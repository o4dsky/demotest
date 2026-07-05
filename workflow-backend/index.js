const WorkflowEngine        = require('./engine/WorkflowEngine');

const StrategyRegistry      = require('./registry/StrategyRegistry');
const ExecutorRegistry      = require('./registry/ExecutorRegistry');
const SchedulerRegistry     = require('./registry/SchedulerRegistry');
const HandlerRegistry       = require('./registry/HandlerRegistry');

const LinearStrategy        = require('./strategies/LinearStrategy');
const TreeStrategy          = require('./strategies/TreeStrategy');
const GraphStrategy         = require('./strategies/GraphStrategy');
const CircularStrategy      = require('./strategies/CircularStrategy');

const FunctionExecutor      = require('./executors/FunctionExecutor');
const HttpExecutor          = require('./executors/HttpExecutor');

const CronScheduler         = require('./schedulers/CronScheduler');
const IntervalScheduler     = require('./schedulers/IntervalScheduler');

const RegisterUserHandler   = require('./handlers/api/registerUser');
const LoginUserHandler   = require('./handlers/api/loginUser');
const EnrichProfileHandler  = require('./handlers/api/enrichProfile');

const SaveUserHandler       = require('./handlers/db/saveUser');
const PublishMessageHandler = require('./handlers/queue/publishMessage');
const SendEmailHandler      = require('./handlers/notification/sendEmail');
const SendSmsHandler        = require('./handlers/notification/sendSms');  // Adding sms



const CheckBalanceHandler   = require('./handlers/payment/checkBalance');    // new
const ProcessPaymentHandler = require('./handlers/payment/processPayment');  // new
const VerifyPaymentHandler  = require('./handlers/payment/verifyPayment');   // new



// const userRepository        = require('./infra/userRepository');
// const queueService          = require('./infra/queueService');
// const emailService          = require('./infra/emailService');


const handlerRegistry = new HandlerRegistry()
    .register('api.registerUser',        new RegisterUserHandler())
    .register('api.loginUser',        new LoginUserHandler())
    .register('api.enrichProfile',      new EnrichProfileHandler())

   // .register('db.saveUser',             new SaveUserHandler(userRepository))
    .register('db.saveUser',             new SaveUserHandler())
    // .register('queue.publishMessage',    new PublishMessageHandler(queueService))
    .register('queue.publishMessage',    new PublishMessageHandler())
   // .register('notification.sendEmail',  new SendEmailHandler(emailService));
    .register('notification.sendEmail',  new SendEmailHandler())
    .register('notification.sendSms',  new SendSmsHandler())
    .register('payment.checkBalance',    new CheckBalanceHandler())   
  .register('payment.processPayment',  new ProcessPaymentHandler())          
  .register('payment.verifyPayment',   new VerifyPaymentHandler());   
  ;



const strategyRegistry = new StrategyRegistry();
strategyRegistry.register('linear',   new LinearStrategy());
strategyRegistry.register('tree',     new TreeStrategy());
strategyRegistry.register('graph',    new GraphStrategy());
strategyRegistry.register('circular', new CircularStrategy());


const executorRegistry = new ExecutorRegistry();
executorRegistry.register('function', new FunctionExecutor(handlerRegistry));
executorRegistry.register('http',     new HttpExecutor());


const schedulerRegistry = new SchedulerRegistry();
schedulerRegistry.register('cron',     new CronScheduler());
schedulerRegistry.register('interval', new IntervalScheduler());


const engine = new WorkflowEngine({
    strategyRegistry,
    executorRegistry,
    schedulerRegistry,
    handlerRegistry
});

module.exports = engine;