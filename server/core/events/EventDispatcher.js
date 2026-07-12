const EventEmitter = require('events');

class CoreEventDispatcher extends EventEmitter {
  dispatch(eventName, payload) {
    this.emit(eventName, payload);
  }

  subscribe(eventName, listener) {
    this.on(eventName, listener);
  }
}

module.exports = new CoreEventDispatcher();
