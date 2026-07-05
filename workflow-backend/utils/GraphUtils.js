class GraphUtils {

    static topologicalSort(
        nodes,
        edges
    ) {

        const graph =
            new Map();

        const inDegree =
            new Map();

        const result = [];

        nodes.forEach(node => {

            graph.set(
                node.id,
                []
            );

            inDegree.set(
                node.id,
                0
            );
        });

        edges.forEach(edge => {

            graph
                .get(edge.source)
                .push(edge.target);

            inDegree.set(
                edge.target,
                inDegree.get(edge.target) + 1
            );
        });

        const queue =
            [];

        inDegree.forEach(
            (count, nodeId) => {

                if (count === 0) {
                    queue.push(nodeId);
                }
            }
        );

        while (queue.length) {

            const nodeId =
                queue.shift();

            result.push(
                nodes.find(
                    n =>
                        n.id ===
                        nodeId
                )
            );

            graph
                .get(nodeId)
                .forEach(
                    neighbor => {

                        inDegree.set(
                            neighbor,
                            inDegree.get(
                                neighbor
                            ) - 1
                        );

                        if (
                            inDegree.get(
                                neighbor
                            ) === 0
                        ) {
                            queue.push(
                                neighbor
                            );
                        }
                    }
                );
        }

        return result;
    }
}

module.exports =
    GraphUtils;