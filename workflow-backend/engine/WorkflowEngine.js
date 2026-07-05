// WorkflowEngine.js
const EventEmitter = require("events");
const { v4: uuidv4 } = require("uuid");

class WorkflowEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.workflows = new Map();
    this.executions = new Map();
    this.maxConcurrent = options.maxConcurrent || 10;
    this.activeExecutions = 0;
    this.executionQueue = [];
    this.handlerRegistry = options.handlerRegistry || null;
    this.strategyRegistry = options.strategyRegistry || null;
    this.executorRegistry = options.executorRegistry || null;
    this.schedulerRegistry = options.schedulerRegistry || null;
  }

  registerWorkflow(workflowDefinition) {
    const { id, name, type, nodes, edges, schedule } = workflowDefinition;

    this.validateWorkflow(workflowDefinition);

    const workflow = {
      id,
      name,
      type,
      nodes: new Map(nodes.map((node) => [node.id, node])),
      edges: edges || [],
      schedule: schedule || null,
      executionHistory: [],
    };

    this.workflows.set(id, workflow);

    if (schedule) {
      this.setupScheduling(id, schedule);
    }

    return workflow;
  }

  validateWorkflow(workflow) {
    const { id, type, nodes, edges } = workflow;

    if (!id || !nodes || nodes.length === 0) {
      throw new Error("Invalid workflow: missing id or nodes");
    }

    if (type !== "circular") {
      const hasCycle = this.detectCycle(nodes, edges);
      if (hasCycle) {
        throw new Error(`Circular dependency detected in ${type} workflow`);
      }
    }

    if (edges) {
      const nodeIds = new Set(nodes.map((n) => n.id));
      for (const edge of edges) {
        if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
          throw new Error(`Invalid edge: ${edge.source} -> ${edge.target}`);
        }
      }
    }

    if (this.handlerRegistry) {
      for (const node of nodes) {
        if (
          node.action?.type === "function" &&
          typeof node.action.handler === "string"
        ) {
          if (!this.handlerRegistry.has(node.action.handler)) {
            throw new Error(
              `Workflow "${id}": node "${node.id}" references unknown handler ` +
                `"${node.action.handler}". ` +
                `Registered: ${this.handlerRegistry.list().join(", ")}`
            );
          }
        }
      }
    }
  }

  detectCycle(nodes, edges) {
    const graph = new Map();
    const visited = new Set();
    const recursionStack = new Set();

    nodes.forEach((node) => graph.set(node.id, []));
    edges.forEach((edge) => {
      graph.get(edge.source).push(edge.target);
    });

    const hasCycle = (node) => {
      visited.add(node);
      recursionStack.add(node);

      const neighbors = graph.get(node) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (hasCycle(neighbor)) return true;
        } else if (recursionStack.has(neighbor)) {
          return true;
        }
      }

      recursionStack.delete(node);
      return false;
    };

    for (const node of graph.keys()) {
      if (!visited.has(node)) {
        if (hasCycle(node)) return true;
      }
    }

    return false;
  }

  setupScheduling(workflowId, schedule) {
    const { cron, interval } = schedule;
    let scheduleId;

    if (cron) {
      const cronJob = require("node-cron");
      scheduleId = cronJob.schedule(cron, async () => {
        await this.executeWorkflow(workflowId);
      });
    } else if (interval) {
      scheduleId = setInterval(async () => {
        await this.executeWorkflow(workflowId);
      }, interval);
    }

    this.workflows.get(workflowId).scheduleId = scheduleId;
  }

  async executeWorkflow(workflowId, input = {}, executionId = uuidv4()) {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    if (this.activeExecutions >= this.maxConcurrent) {
      return new Promise((resolve, reject) => {
        this.executionQueue.push({
          workflowId,
          input,
          executionId,
          resolve,
          reject,
        });
      });
    }

    return this.runExecution(workflow, input, executionId);
  }

  async runExecution(workflow, input, executionId) {
    this.activeExecutions++;

    const execution = {
      id: executionId,
      workflowId: workflow.id,
      status: "running",
      startTime: new Date(),
      endTime: null,
      input,
      results: new Map(),
      context: {},
      nodeStatus: new Map(),
    };

    this.executions.set(executionId, execution);
    this.emit("execution:start", execution);

    try {
      const executionOrder = this.getExecutionOrder(workflow, input);

      for (const node of executionOrder) {
        const nodeResult = await this.executeNode(node, execution);
        execution.results.set(node.id, nodeResult);
        execution.nodeStatus.set(node.id, "completed");

        if (nodeResult.output) {
          execution.context[node.id] = nodeResult.output;
        }

        this.emit("node:completed", {
          executionId,
          nodeId: node.id,
          result: nodeResult,
        });

        if (nodeResult.shouldStop) {
          execution.status = "stopped";
          break;
        }
      }

      execution.status = "completed";
      execution.endTime = new Date();
      this.emit("execution:complete", execution);
      this.processQueue();

      return execution;
    } catch (error) {
      execution.status = "failed";
      execution.error = error.message;
      execution.endTime = new Date();
      this.emit("execution:error", { execution, error });
      this.processQueue();
      throw error;
    } finally {
      this.activeExecutions--;
    }
  }

  getExecutionOrder(workflow, input) {
    switch (workflow.type) {
      case "linear":
        return this.getLinearOrder(workflow);
      case "tree":
        return this.getTreeOrder(workflow, input);
      case "graph":
        return this.getGraphOrder(workflow);
      case "circular":
        return this.getCircularOrder(workflow, input);
      default:
        return this.topologicalSort(workflow);
    }
  }

  getLinearOrder(workflow) {
    const order = [];
    const nodeIds = Array.from(workflow.nodes.keys());
    const edges = workflow.edges;
    const hasIncoming = new Set(edges.map((e) => e.target));
    let currentNode = nodeIds.find((id) => !hasIncoming.has(id));

    while (currentNode) {
      order.push(workflow.nodes.get(currentNode));
      const nextEdge = edges.find((e) => e.source === currentNode);
      currentNode = nextEdge ? nextEdge.target : null;
    }

    return order;
  }

  getTreeOrder(workflow, input) {
    const order = [];
    const visited = new Set();
    const queue = [];
    const hasIncoming = new Set(workflow.edges.map((e) => e.target));
    const roots = Array.from(workflow.nodes.keys()).filter(
      (id) => !hasIncoming.has(id)
    );

    queue.push(...roots);

    while (queue.length > 0) {
      const currentNodeId = queue.shift();
      if (visited.has(currentNodeId)) continue;

      order.push(workflow.nodes.get(currentNodeId));
      visited.add(currentNodeId);

      const children = workflow.edges
        .filter((e) => e.source === currentNodeId)
        .map((e) => e.target);

      queue.push(...children);
    }

    return order;
  }

  getGraphOrder(workflow) {
    return this.topologicalSort(workflow);
  }

  getCircularOrder(workflow, input) {
    const maxIterations = input.maxIterations || 10;
    const order = [];
    let iterations = 0;
    const topologicalOrder = this.topologicalSort(workflow);

    while (iterations < maxIterations) {
      for (const node of topologicalOrder) {
        order.push({ ...node, iteration: iterations });
      }
      iterations++;

      const exitNode = workflow.nodes.get("exit");
      if (exitNode && this.evaluateExitCondition(exitNode, input, iterations)) {
        break;
      }
    }

    return order;
  }

  topologicalSort(workflow) {
    const inDegree = new Map();
    const graph = new Map();
    const order = [];

    workflow.nodes.forEach((node, id) => {
      inDegree.set(id, 0);
      graph.set(id, []);
    });

    workflow.edges.forEach((edge) => {
      graph.get(edge.source).push(edge.target);
      inDegree.set(edge.target, inDegree.get(edge.target) + 1);
    });

    const queue = Array.from(workflow.nodes.keys()).filter(
      (id) => inDegree.get(id) === 0
    );

    while (queue.length > 0) {
      const nodeId = queue.shift();
      order.push(workflow.nodes.get(nodeId));

      graph.get(nodeId).forEach((neighbor) => {
        inDegree.set(neighbor, inDegree.get(neighbor) - 1);
        if (inDegree.get(neighbor) === 0) {
          queue.push(neighbor);
        }
      });
    }

    return order;
  }

  async executeNode(node, execution) {
    const { id, type, action, condition, parallel } = node;

    this.emit("node:start", { executionId: execution.id, nodeId: id });

    try {
      let result;

      if (type === "parallel" && parallel) {
        const parallelResults = await Promise.all(
          parallel.map((subNode) => this.executeNode(subNode, execution))
        );
        result = { output: parallelResults, parallel: true };
      } else if (condition) {
        const shouldExecute = this.evaluateCondition(
          condition,
          execution.context
        );
        result = shouldExecute
          ? await this.executeAction(action, execution)
          : { skipped: true, reason: "condition not met" };
      } else {
        result = await this.executeAction(action, execution);
      }

      return result;
    } catch (error) {
      this.emit("node:error", { executionId: execution.id, nodeId: id, error });
      throw error;
    }
  }

  async executeAction(action, execution) {
    const { type, handler, retryCount = 3, retryDelay = 1000, saveAs } = action;

    let lastError;
    for (let attempt = 1; attempt <= retryCount; attempt++) {
      try {
        if (type === "function") {
          if (!this.handlerRegistry) {
            throw new Error("No handlerRegistry provided to WorkflowEngine");
          }

          const resolvedHandler = this.handlerRegistry.resolve(handler);
          const result = await resolvedHandler.execute(
            execution.context,
            execution.input
          );

          if (saveAs) {
            execution.context[saveAs] = result;
          }

          return { output: result, attempt };
        } else if (type === "http") {
          const response = await this.makeHttpRequest(handler);
          return { output: response, attempt };
        } else if (type === "subworkflow") {
          const subResult = await this.executeWorkflow(
            handler.workflowId,
            { ...execution.input, ...handler.params },
            `${execution.id}_sub_${Date.now()}`
          );
          return { output: subResult, attempt };
        }
      } catch (error) {
        lastError = error;
        if (attempt < retryCount) {
          await this.sleep(retryDelay * attempt);
        }
      }
    }

    throw lastError;
  }

  async makeHttpRequest(config) {
    const axios = require("axios");
    const { url, method = "GET", headers = {}, data } = config;
    const response = await axios({ method, url, headers, data });
    return response.data;
  }

  evaluateCondition(condition, context) {
    const { field, operator, value } = condition;
    const fieldValue = this.getNestedValue(context, field);

    switch (operator) {
      case "eq":
        return fieldValue === value;
      case "neq":
        return fieldValue !== value;
      case "gt":
        return fieldValue > value;
      case "lt":
        return fieldValue < value;
      case "contains":
        return fieldValue.includes(value);
      default:
        return true;
    }
  }

  evaluateExitCondition(node, context, iteration) {
    if (node.exitCondition) {
      return this.evaluateCondition(node.exitCondition, {
        ...context,
        iteration,
      });
    }
    return false;
  }

  getNestedValue(obj, path) {
    return path.split(".").reduce((current, key) => current?.[key], obj);
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  processQueue() {
    if (
      this.executionQueue.length > 0 &&
      this.activeExecutions < this.maxConcurrent
    ) {
      const next = this.executionQueue.shift();
      this.runExecution(
        this.workflows.get(next.workflowId),
        next.input,
        next.executionId
      )
        .then(next.resolve)
        .catch(next.reject);
    }
  }

  getExecutionStatus(executionId) {
    return this.executions.get(executionId);
  }

  async stopExecution(executionId) {
    const execution = this.executions.get(executionId);
    if (execution && execution.status === "running") {
      execution.status = "stopped";
      this.emit("execution:stopped", execution);
      return true;
    }
    return false;
  }
}

module.exports = WorkflowEngine;
