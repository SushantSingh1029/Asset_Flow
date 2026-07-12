const EventEmitter = require('events');
class AssetFlowEmitter extends EventEmitter {}
const eventBus = new AssetFlowEmitter();

module.exports = eventBus;
