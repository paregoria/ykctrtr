var __extends = (this && this.__extends) || function (d, b) {
    for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p];
    function __() { this.constructor = d; }
    d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
};
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
System.register("utilities/Async/Async", [], function(exports_1, context_1) {
    "use strict";
    var __moduleName = context_1 && context_1.id;
    var Async;
    return {
        setters:[],
        execute: function() {
            Async = (function () {
                function Async(parent, onError) {
                    this._timeoutIds = null;
                    this._immediateIds = null;
                    this._intervalIds = null;
                    this._animationFrameIds = null;
                    this._isDisposed = false;
                    this._parent = parent || null;
                    this._onErrorHandler = onError;
                    this._noop = function () { };
                }
                Async.prototype.dispose = function () {
                    var id;
                    this._isDisposed = true;
                    this._parent = null;
                    if (this._timeoutIds) {
                        for (id in this._timeoutIds) {
                            if (this._timeoutIds.hasOwnProperty(id)) {
                                this.clearTimeout(id);
                            }
                        }
                        this._timeoutIds = null;
                    }
                    if (this._immediateIds) {
                        for (id in this._immediateIds) {
                            if (this._immediateIds.hasOwnProperty(id)) {
                                this.clearImmediate(id);
                            }
                        }
                        this._immediateIds = null;
                    }
                    if (this._intervalIds) {
                        for (id in this._intervalIds) {
                            if (this._intervalIds.hasOwnProperty(id)) {
                                this.clearInterval(id);
                            }
                        }
                        this._intervalIds = null;
                    }
                    if (this._animationFrameIds) {
                        for (id in this._animationFrameIds) {
                            if (this._animationFrameIds.hasOwnProperty(id)) {
                                this.cancelAnimationFrame(id);
                            }
                        }
                        this._animationFrameIds = null;
                    }
                };
                Async.prototype.setTimeout = function (callback, duration) {
                    var _this = this;
                    var timeoutId = 0;
                    if (!this._isDisposed) {
                        if (!this._timeoutIds) {
                            this._timeoutIds = {};
                        }
                        timeoutId = setTimeout(function () {
                            try {
                                delete _this._timeoutIds[timeoutId];
                                callback.apply(_this._parent);
                            }
                            catch (e) {
                                if (_this._onErrorHandler) {
                                    _this._onErrorHandler(e);
                                }
                            }
                        }, duration);
                        this._timeoutIds[timeoutId] = true;
                    }
                    return timeoutId;
                };
                Async.prototype.clearTimeout = function (id) {
                    if (this._timeoutIds && this._timeoutIds[id]) {
                        clearTimeout(id);
                        delete this._timeoutIds[id];
                    }
                };
                Async.prototype.setImmediate = function (callback) {
                    var _this = this;
                    var immediateId = 0;
                    if (!this._isDisposed) {
                        if (!this._immediateIds) {
                            this._immediateIds = {};
                        }
                        var setImmediateCallback = function () {
                            try {
                                delete _this._immediateIds[immediateId];
                                callback.apply(_this._parent);
                            }
                            catch (e) {
                                _this._logError(e);
                            }
                        };
                        immediateId = window.setImmediate ? window.setImmediate(setImmediateCallback) : window.setTimeout(setImmediateCallback, 0);
                        this._immediateIds[immediateId] = true;
                    }
                    return immediateId;
                };
                Async.prototype.clearImmediate = function (id) {
                    if (this._immediateIds && this._immediateIds[id]) {
                        window.clearImmediate ? window.clearImmediate(id) : window.clearTimeout(id);
                        delete this._immediateIds[id];
                    }
                };
                Async.prototype.setInterval = function (callback, duration) {
                    var _this = this;
                    var intervalId = 0;
                    if (!this._isDisposed) {
                        if (!this._intervalIds) {
                            this._intervalIds = {};
                        }
                        intervalId = setInterval(function () {
                            try {
                                callback.apply(_this._parent);
                            }
                            catch (e) {
                                _this._logError(e);
                            }
                        }, duration);
                        this._intervalIds[intervalId] = true;
                    }
                    return intervalId;
                };
                Async.prototype.clearInterval = function (id) {
                    if (this._intervalIds && this._intervalIds[id]) {
                        clearInterval(id);
                        delete this._intervalIds[id];
                    }
                };
                Async.prototype.throttle = function (func, wait, options) {
                    var _this = this;
                    if (this._isDisposed) {
                        return this._noop;
                    }
                    var waitMS = wait || 0;
                    var leading = true;
                    var trailing = true;
                    var lastExecuteTime = 0;
                    var lastResult;
                    var lastArgs;
                    var timeoutId = null;
                    if (options && typeof (options.leading) === 'boolean') {
                        leading = options.leading;
                    }
                    if (options && typeof (options.trailing) === 'boolean') {
                        trailing = options.trailing;
                    }
                    var callback = function (userCall) {
                        var now = (new Date).getTime();
                        var delta = now - lastExecuteTime;
                        var waitLength = leading ? waitMS - delta : waitMS;
                        if (delta >= waitMS && (!userCall || leading)) {
                            lastExecuteTime = now;
                            if (timeoutId) {
                                _this.clearTimeout(timeoutId);
                                timeoutId = null;
                            }
                            lastResult = func.apply(_this._parent, lastArgs);
                        }
                        else if (timeoutId === null && trailing) {
                            timeoutId = _this.setTimeout(callback, waitLength);
                        }
                        return lastResult;
                    };
                    var resultFunction = function () {
                        var args = [];
                        for (var _i = 0; _i < arguments.length; _i++) {
                            args[_i - 0] = arguments[_i];
                        }
                        lastArgs = args;
                        return callback(true);
                    };
                    return resultFunction;
                };
                Async.prototype.debounce = function (func, wait, options) {
                    var _this = this;
                    if (this._isDisposed) {
                        return this._noop;
                    }
                    var waitMS = wait || 0;
                    var leading = false;
                    var trailing = true;
                    var maxWait = null;
                    var lastCallTime = 0;
                    var lastExecuteTime = (new Date).getTime();
                    var lastResult;
                    var lastArgs;
                    var timeoutId = null;
                    if (options && typeof (options.leading) === 'boolean') {
                        leading = options.leading;
                    }
                    if (options && typeof (options.trailing) === 'boolean') {
                        trailing = options.trailing;
                    }
                    if (options && typeof (options.maxWait) === 'number' && !isNaN(options.maxWait)) {
                        maxWait = options.maxWait;
                    }
                    var callback = function (userCall) {
                        var now = (new Date).getTime();
                        var executeImmediately = false;
                        if (userCall) {
                            if (leading && now - lastCallTime >= waitMS) {
                                executeImmediately = true;
                            }
                            lastCallTime = now;
                        }
                        var delta = now - lastCallTime;
                        var waitLength = waitMS - delta;
                        var maxWaitDelta = now - lastExecuteTime;
                        var maxWaitExpired = false;
                        if (maxWait !== null) {
                            if (maxWaitDelta >= maxWait && timeoutId) {
                                maxWaitExpired = true;
                            }
                            else {
                                waitLength = Math.min(waitLength, maxWait - maxWaitDelta);
                            }
                        }
                        if (delta >= waitMS || maxWaitExpired || executeImmediately) {
                            if (timeoutId) {
                                _this.clearTimeout(timeoutId);
                                timeoutId = null;
                            }
                            lastExecuteTime = now;
                            lastResult = func.apply(_this._parent, lastArgs);
                        }
                        else if ((timeoutId === null || !userCall) && trailing) {
                            timeoutId = _this.setTimeout(callback, waitLength);
                        }
                        return lastResult;
                    };
                    var resultFunction = function () {
                        var args = [];
                        for (var _i = 0; _i < arguments.length; _i++) {
                            args[_i - 0] = arguments[_i];
                        }
                        lastArgs = args;
                        return callback(true);
                    };
                    return resultFunction;
                };
                Async.prototype.requestAnimationFrame = function (callback) {
                    var _this = this;
                    var animationFrameId = 0;
                    if (!this._isDisposed) {
                        if (!this._animationFrameIds) {
                            this._animationFrameIds = {};
                        }
                        var animationFrameCallback = function () {
                            try {
                                delete _this._animationFrameIds[animationFrameId];
                                callback.apply(_this._parent);
                            }
                            catch (e) {
                                _this._logError(e);
                            }
                        };
                        animationFrameId = window.requestAnimationFrame ?
                            window.requestAnimationFrame(animationFrameCallback) :
                            window.setTimeout(animationFrameCallback, 0);
                        this._animationFrameIds[animationFrameId] = true;
                    }
                    return animationFrameId;
                };
                Async.prototype.cancelAnimationFrame = function (id) {
                    if (this._animationFrameIds && this._animationFrameIds[id]) {
                        window.cancelAnimationFrame ? window.cancelAnimationFrame(id) : window.clearTimeout(id);
                        delete this._animationFrameIds[id];
                    }
                };
                Async.prototype._logError = function (e) {
                    if (this._onErrorHandler) {
                        this._onErrorHandler(e);
                    }
                };
                return Async;
            }());
            exports_1("Async", Async);
        }
    }
});
System.register("utilities/eventGroup/EventGroup", [], function(exports_2, context_2) {
    "use strict";
    var __moduleName = context_2 && context_2.id;
    var EventGroup;
    return {
        setters:[],
        execute: function() {
            EventGroup = (function () {
                function EventGroup(parent) {
                    this._id = EventGroup._uniqueId++;
                    this._parent = parent;
                    this._eventRecords = [];
                }
                EventGroup.raise = function (target, eventName, eventArgs, bubbleEvent) {
                    var retVal;
                    if (EventGroup._isElement(target)) {
                        if (document.createEvent) {
                            var ev = document.createEvent('HTMLEvents');
                            ev.initEvent(eventName, bubbleEvent, true);
                            ev['args'] = eventArgs;
                            retVal = target.dispatchEvent(ev);
                        }
                        else if (document['createEventObject']) {
                            var evObj = document['createEventObject'](eventArgs);
                            target.fireEvent('on' + eventName, evObj);
                        }
                    }
                    else {
                        while (target && retVal !== false) {
                            var events = target.__events__;
                            var eventRecords = events ? events[eventName] : null;
                            for (var id in eventRecords) {
                                if (eventRecords.hasOwnProperty(id)) {
                                    var eventRecordList = eventRecords[id];
                                    for (var listIndex = 0; retVal !== false && listIndex < eventRecordList.length; listIndex++) {
                                        var record = eventRecordList[listIndex];
                                        if (record.objectCallback) {
                                            retVal = record.objectCallback.call(record.parent, eventArgs);
                                        }
                                    }
                                }
                            }
                            target = bubbleEvent ? target.parent : null;
                        }
                    }
                    return retVal;
                };
                EventGroup.isObserved = function (target, eventName) {
                    var events = target && target.__events__;
                    return !!events && !!events[eventName];
                };
                EventGroup.isDeclared = function (target, eventName) {
                    var declaredEvents = target && target.__declaredEvents;
                    return !!declaredEvents && !!declaredEvents[eventName];
                };
                EventGroup.stopPropagation = function (event) {
                    if (event.stopPropagation) {
                        event.stopPropagation();
                    }
                    else {
                        event.cancelBubble = true;
                    }
                };
                EventGroup._isElement = function (target) {
                    return !!target && (target.addEventListener || target instanceof HTMLElement);
                };
                EventGroup.prototype.dispose = function () {
                    if (!this._isDisposed) {
                        this._isDisposed = true;
                        this.off();
                        this._parent = null;
                    }
                };
                EventGroup.prototype.onAll = function (target, events, useCapture) {
                    for (var eventName in events) {
                        if (events.hasOwnProperty(eventName)) {
                            this.on(target, eventName, events[eventName], useCapture);
                        }
                    }
                };
                EventGroup.prototype.on = function (target, eventName, callback, useCapture) {
                    var _this = this;
                    if (eventName.indexOf(',') > -1) {
                        var events = eventName.split(/[ ,]+/);
                        for (var i = 0; i < events.length; i++) {
                            this.on(target, events[i], callback, useCapture);
                        }
                    }
                    else {
                        var parent_1 = this._parent;
                        var eventRecord = {
                            target: target,
                            eventName: eventName,
                            parent: parent_1,
                            callback: callback,
                            objectCallback: null,
                            elementCallback: null,
                            useCapture: useCapture
                        };
                        var events = (target.__events__ = target.__events__ || {});
                        events[eventName] = events[eventName] || {
                            count: 0
                        };
                        events[eventName][this._id] = events[eventName][this._id] || [];
                        events[eventName][this._id].push(eventRecord);
                        events[eventName].count++;
                        if (EventGroup._isElement(target)) {
                            var processElementEvent = function () {
                                var args = [];
                                for (var _i = 0; _i < arguments.length; _i++) {
                                    args[_i - 0] = arguments[_i];
                                }
                                if (_this._isDisposed) {
                                    return;
                                }
                                var result;
                                try {
                                    result = callback.apply(parent_1, args);
                                    if (result === false && args[0]) {
                                        var e = args[0];
                                        if (e.preventDefault) {
                                            e.preventDefault();
                                        }
                                        if (e.stopPropagation) {
                                            e.stopPropagation();
                                        }
                                        e.cancelBubble = true;
                                    }
                                }
                                catch (e) {
                                }
                                return result;
                            };
                            eventRecord.elementCallback = processElementEvent;
                            if (target.addEventListener) {
                                target.addEventListener(eventName, processElementEvent, useCapture);
                            }
                            else if (target.attachEvent) {
                                target.attachEvent('on' + eventName, processElementEvent);
                            }
                        }
                        else {
                            var processObjectEvent = function () {
                                var args = [];
                                for (var _i = 0; _i < arguments.length; _i++) {
                                    args[_i - 0] = arguments[_i];
                                }
                                if (_this._isDisposed) {
                                    return;
                                }
                                return callback.apply(parent_1, args);
                            };
                            eventRecord.objectCallback = processObjectEvent;
                        }
                        this._eventRecords.push(eventRecord);
                    }
                };
                EventGroup.prototype.off = function (target, eventName, callback, useCapture) {
                    for (var i = 0; i < this._eventRecords.length; i++) {
                        var eventRecord = this._eventRecords[i];
                        if ((!target || target === eventRecord.target) &&
                            (!eventName || eventName === eventRecord.eventName) &&
                            (!callback || callback === eventRecord.callback) &&
                            ((typeof useCapture !== 'boolean') || useCapture === eventRecord.useCapture)) {
                            var events = eventRecord.target.__events__;
                            var targetArrayLookup = events[eventRecord.eventName];
                            var targetArray = targetArrayLookup ? targetArrayLookup[this._id] : null;
                            if (targetArray) {
                                if (targetArray.length === 1 || !callback) {
                                    targetArrayLookup.count -= targetArray.length;
                                    delete events[eventRecord.eventName][this._id];
                                }
                                else {
                                    targetArrayLookup.count--;
                                    targetArray.splice(targetArray.indexOf(eventRecord), 1);
                                }
                                if (!targetArrayLookup.count) {
                                    delete events[eventRecord.eventName];
                                }
                            }
                            if (eventRecord.elementCallback) {
                                if (eventRecord.target.removeEventListener) {
                                    eventRecord.target.removeEventListener(eventRecord.eventName, eventRecord.elementCallback, eventRecord.useCapture);
                                }
                                else if (eventRecord.target.detachEvent) {
                                    eventRecord.target.detachEvent('on' + eventRecord.eventName, eventRecord.elementCallback);
                                }
                            }
                            this._eventRecords.splice(i--, 1);
                        }
                    }
                };
                EventGroup.prototype.raise = function (eventName, eventArgs, bubbleEvent) {
                    return EventGroup.raise(this._parent, eventName, eventArgs, bubbleEvent);
                };
                EventGroup.prototype.declare = function (event) {
                    var declaredEvents = this._parent.__declaredEvents = this._parent.__declaredEvents || {};
                    if (typeof event === 'string') {
                        declaredEvents[event] = true;
                    }
                    else {
                        for (var i = 0; i < event.length; i++) {
                            declaredEvents[event[i]] = true;
                        }
                    }
                };
                EventGroup._uniqueId = 0;
                return EventGroup;
            }());
            exports_2("EventGroup", EventGroup);
        }
    }
});
System.register("common/IDisposable", [], function(exports_3, context_3) {
    "use strict";
    var __moduleName = context_3 && context_3.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("common/BaseComponent", ['react', "utilities/Async/Async", "utilities/eventGroup/EventGroup"], function(exports_4, context_4) {
    "use strict";
    var __moduleName = context_4 && context_4.id;
    var React, Async_1, EventGroup_1;
    var BaseComponent;
    function _makeAllSafe(obj, prototype, methodNames) {
        for (var i = 0, len = methodNames.length; i < len; i++) {
            _makeSafe(obj, prototype, methodNames[i]);
        }
    }
    function _makeSafe(obj, prototype, methodName) {
        var classMethod = obj[methodName];
        var prototypeMethod = prototype[methodName];
        if (classMethod || prototypeMethod) {
            obj[methodName] = function () {
                var retVal;
                try {
                    if (prototypeMethod) {
                        retVal = prototypeMethod.apply(this, arguments);
                    }
                    if (classMethod) {
                        retVal = classMethod.apply(this, arguments);
                    }
                }
                catch (e) {
                    var errorMessage = "Exception in " + obj.className + "." + methodName + "(): " + (typeof e === 'string' ? e : e.stack);
                    if (BaseComponent.onError) {
                        BaseComponent.onError(errorMessage, e);
                    }
                }
                return retVal;
            };
        }
    }
    function _warnDeprecation(obj, propertyName, newPropertyName) {
        if (console && console.warn) {
            var deprecationMessage = obj.className + " property '" + propertyName + "' was used but has been deprecated.";
            if (newPropertyName) {
                deprecationMessage += " Use '" + newPropertyName + "' instead.";
            }
            console.warn(deprecationMessage);
        }
    }
    return {
        setters:[
            function (React_1) {
                React = React_1;
            },
            function (Async_1_1) {
                Async_1 = Async_1_1;
            },
            function (EventGroup_1_1) {
                EventGroup_1 = EventGroup_1_1;
            }],
        execute: function() {
            BaseComponent = (function (_super) {
                __extends(BaseComponent, _super);
                function BaseComponent(props, deprecatedProps) {
                    _super.call(this, props);
                    if (deprecatedProps) {
                        for (var propName in deprecatedProps) {
                            if (propName in props) {
                                _warnDeprecation(this, propName, deprecatedProps[propName]);
                            }
                        }
                    }
                    _makeAllSafe(this, BaseComponent.prototype, [
                        'componentWillMount',
                        'componentDidMount',
                        'shouldComponentUpdate',
                        'componentWillUpdate',
                        'componentWillReceiveProps',
                        'render',
                        'componentDidUpdate',
                        'componentWillUnmount'
                    ]);
                }
                BaseComponent.prototype.componentWillUnmount = function () {
                    if (this.__disposables) {
                        for (var i = 0, len = this._disposables.length; i < len; i++) {
                            var disposable = this.__disposables[i];
                            if (disposable.dispose) {
                                disposable.dispose();
                            }
                        }
                        this.__disposables = null;
                    }
                };
                Object.defineProperty(BaseComponent.prototype, "className", {
                    get: function () {
                        var funcNameRegex = /function (.{1,})\(/;
                        var results = (funcNameRegex).exec((this).constructor.toString());
                        return (results && results.length > 1) ? results[1] : '';
                    },
                    enumerable: true,
                    configurable: true
                });
                Object.defineProperty(BaseComponent.prototype, "_disposables", {
                    get: function () {
                        if (!this.__disposables) {
                            this.__disposables = [];
                        }
                        return this.__disposables;
                    },
                    enumerable: true,
                    configurable: true
                });
                Object.defineProperty(BaseComponent.prototype, "_async", {
                    get: function () {
                        if (!this.__async) {
                            this.__async = new Async_1.Async(this);
                            this._disposables.push(this.__async);
                        }
                        return this.__async;
                    },
                    enumerable: true,
                    configurable: true
                });
                Object.defineProperty(BaseComponent.prototype, "_events", {
                    get: function () {
                        if (!this.__events) {
                            this.__events = new EventGroup_1.EventGroup(this);
                            this._disposables.push(this.__events);
                        }
                        return this.__events;
                    },
                    enumerable: true,
                    configurable: true
                });
                BaseComponent.prototype._resolveRef = function (refName) {
                    var _this = this;
                    if (!this.__resolves) {
                        this.__resolves = {};
                    }
                    if (!this.__resolves[refName]) {
                        this.__resolves[refName] = function (ref) { return _this[refName] = ref; };
                    }
                    return this.__resolves[refName];
                };
                return BaseComponent;
            }(React.Component));
            exports_4("BaseComponent", BaseComponent);
            BaseComponent.onError = function (errorMessage) {
                console.error(errorMessage);
                throw errorMessage;
            };
        }
    }
});
System.register("common/ISubscribable", [], function(exports_5, context_5) {
    "use strict";
    var __moduleName = context_5 && context_5.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("common/BaseStore", [], function(exports_6, context_6) {
    "use strict";
    var __moduleName = context_6 && context_6.id;
    var _instanceId, BaseStore;
    return {
        setters:[],
        execute: function() {
            _instanceId = 0;
            BaseStore = (function () {
                function BaseStore() {
                    this._callbacks = {};
                }
                BaseStore.prototype.subscribe = function (onChange) {
                    var _this = this;
                    var id = _instanceId++;
                    this._callbacks[id] = onChange;
                    return { dispose: function () { return delete _this._callbacks[id]; } };
                };
                BaseStore.prototype.emitChange = function () {
                    for (var id in this._callbacks) {
                        if (this._callbacks.hasOwnProperty(id)) {
                            this._callbacks[id]();
                        }
                    }
                };
                return BaseStore;
            }());
            exports_6("BaseStore", BaseStore);
        }
    }
});
System.register("common/BaseStore.test", ["common/BaseStore"], function(exports_7, context_7) {
    "use strict";
    var __moduleName = context_7 && context_7.id;
    var BaseStore_1;
    var expect, TestStore;
    return {
        setters:[
            function (BaseStore_1_1) {
                BaseStore_1 = BaseStore_1_1;
            }],
        execute: function() {
            expect = chai.expect;
            TestStore = (function (_super) {
                __extends(TestStore, _super);
                function TestStore() {
                    _super.apply(this, arguments);
                }
                TestStore.prototype.doThings = function () {
                    this.emitChange();
                };
                return TestStore;
            }(BaseStore_1.BaseStore));
            describe('BaseStore', function () {
                it('can emit changes', function () {
                    var test = new TestStore();
                    var hasChanged = false;
                    test.subscribe(function () { return hasChanged = true; });
                    test.doThings();
                    expect(hasChanged).to.be.true;
                });
                it('can unsubscribe', function () {
                    var test = new TestStore();
                    var hasChanged = false;
                    var disposable = test.subscribe(function () { return hasChanged = true; });
                    disposable.dispose();
                    test.doThings();
                    expect(hasChanged).to.be.false;
                });
            });
        }
    }
});
System.register("common/DirectionalHint", [], function(exports_8, context_8) {
    "use strict";
    var __moduleName = context_8 && context_8.id;
    var DirectionalHint;
    return {
        setters:[],
        execute: function() {
            (function (DirectionalHint) {
                DirectionalHint[DirectionalHint["topLeftEdge"] = 0] = "topLeftEdge";
                DirectionalHint[DirectionalHint["topCenter"] = 1] = "topCenter";
                DirectionalHint[DirectionalHint["topRightEdge"] = 2] = "topRightEdge";
                DirectionalHint[DirectionalHint["topAutoEdge"] = 3] = "topAutoEdge";
                DirectionalHint[DirectionalHint["bottomLeftEdge"] = 4] = "bottomLeftEdge";
                DirectionalHint[DirectionalHint["bottomCenter"] = 5] = "bottomCenter";
                DirectionalHint[DirectionalHint["bottomRightEdge"] = 6] = "bottomRightEdge";
                DirectionalHint[DirectionalHint["bottomAutoEdge"] = 7] = "bottomAutoEdge";
                DirectionalHint[DirectionalHint["leftTopEdge"] = 8] = "leftTopEdge";
                DirectionalHint[DirectionalHint["leftCenter"] = 9] = "leftCenter";
                DirectionalHint[DirectionalHint["leftBottomEdge"] = 10] = "leftBottomEdge";
                DirectionalHint[DirectionalHint["rightTopEdge"] = 11] = "rightTopEdge";
                DirectionalHint[DirectionalHint["rightCenter"] = 12] = "rightCenter";
                DirectionalHint[DirectionalHint["rightBottomEdge"] = 13] = "rightBottomEdge";
            })(DirectionalHint || (DirectionalHint = {}));
            exports_8("DirectionalHint", DirectionalHint);
        }
    }
});
System.register("common/IAccessiblePopupProps", [], function(exports_9, context_9) {
    "use strict";
    var __moduleName = context_9 && context_9.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("common/IPoint", [], function(exports_10, context_10) {
    "use strict";
    var __moduleName = context_10 && context_10.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("common/IRectangle", [], function(exports_11, context_11) {
    "use strict";
    var __moduleName = context_11 && context_11.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("common/IRenderFunction", [], function(exports_12, context_12) {
    "use strict";
    var __moduleName = context_12 && context_12.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("common/storeKey", ['../Utilities'], function(exports_13, context_13) {
    "use strict";
    var __moduleName = context_13 && context_13.id;
    var Utilities_1;
    var storeKey;
    return {
        setters:[
            function (Utilities_1_1) {
                Utilities_1 = Utilities_1_1;
            }],
        execute: function() {
            exports_13("storeKey", storeKey = function (name) { return ({ name: name, id: Utilities_1.getId(name) }); });
        }
    }
});
System.register("common/StoreSet", ['../Utilities'], function(exports_14, context_14) {
    "use strict";
    var __moduleName = context_14 && context_14.id;
    var Utilities_2;
    var StoreSet;
    return {
        setters:[
            function (Utilities_2_1) {
                Utilities_2 = Utilities_2_1;
            }],
        execute: function() {
            StoreSet = (function () {
                function StoreSet() {
                    this._stores = {};
                }
                StoreSet.prototype.add = function (key, value) {
                    this._stores[key.id] = value;
                    return this;
                };
                StoreSet.prototype.getStore = function (key) {
                    return this._stores[key.id];
                };
                StoreSet.prototype.merge = function (stores) {
                    var mergedStoreSet = new StoreSet();
                    mergedStoreSet._stores = Utilities_2.assign({}, this._stores, stores);
                    return mergedStoreSet;
                };
                return StoreSet;
            }());
            exports_14("StoreSet", StoreSet);
        }
    }
});
System.register("utilities/scroll", [], function(exports_15, context_15) {
    "use strict";
    var __moduleName = context_15 && context_15.id;
    var _scrollbarWidth, DATA_IS_SCROLLABLE_ATTRIBUTE;
    function getScrollbarWidth() {
        if (_scrollbarWidth === undefined) {
            var scrollDiv = document.createElement('div');
            scrollDiv.style.setProperty('width', '100px');
            scrollDiv.style.setProperty('height', '100px');
            scrollDiv.style.setProperty('overflow', 'scroll');
            scrollDiv.style.setProperty('position', 'absolute');
            scrollDiv.style.setProperty('top', '-9999px');
            document.body.appendChild(scrollDiv);
            _scrollbarWidth = scrollDiv.offsetWidth - scrollDiv.clientWidth;
            document.body.removeChild(scrollDiv);
        }
        return _scrollbarWidth;
    }
    exports_15("getScrollbarWidth", getScrollbarWidth);
    function findScrollableParent(startingElement) {
        var el = startingElement;
        while (el && el !== document.body) {
            if (el.getAttribute(DATA_IS_SCROLLABLE_ATTRIBUTE) === 'true') {
                return el;
            }
            el = el.parentElement;
        }
        el = startingElement;
        while (el && el !== document.body) {
            if (el.getAttribute(DATA_IS_SCROLLABLE_ATTRIBUTE) !== 'false') {
                var styles = getComputedStyle(el);
                var overflowY = styles ? styles.getPropertyValue('overflow-y') : '';
                if (overflowY && (overflowY === 'scroll' || overflowY === 'auto')) {
                    return el;
                }
            }
            el = el.parentElement;
        }
        if (!el || el === document.body) {
            el = window;
        }
        return el;
    }
    exports_15("findScrollableParent", findScrollableParent);
    return {
        setters:[],
        execute: function() {
            exports_15("DATA_IS_SCROLLABLE_ATTRIBUTE", DATA_IS_SCROLLABLE_ATTRIBUTE = 'data-is-scrollable');
        }
    }
});
System.register("utilities/dom", [], function(exports_16, context_16) {
    "use strict";
    var __moduleName = context_16 && context_16.id;
    var _isSSR;
    function setVirtualParent(child, parent) {
        var virtualChild = child;
        var virtualParent = parent;
        if (!virtualChild._virtual) {
            virtualChild._virtual = {
                children: []
            };
        }
        var oldParent = virtualChild._virtual.parent;
        if (oldParent && oldParent !== parent) {
            var index = oldParent._virtual.children.indexOf(virtualChild);
            if (index > -1) {
                oldParent._virtual.children.splice(index, 1);
            }
        }
        virtualChild._virtual.parent = virtualParent || undefined;
        if (virtualParent) {
            if (!virtualParent._virtual) {
                virtualParent._virtual = {
                    children: []
                };
            }
            virtualParent._virtual.children.push(virtualChild);
        }
    }
    exports_16("setVirtualParent", setVirtualParent);
    function getVirtualParent(child) {
        var parent;
        if (child && isVirtualElement(child)) {
            parent = child._virtual.parent;
        }
        return parent;
    }
    exports_16("getVirtualParent", getVirtualParent);
    function getParent(child, allowVirtualParents) {
        if (allowVirtualParents === void 0) { allowVirtualParents = true; }
        return child && (allowVirtualParents && getVirtualParent(child) ||
            child.parentNode && child.parentNode);
    }
    exports_16("getParent", getParent);
    function elementContains(parent, child, allowVirtualParents) {
        if (allowVirtualParents === void 0) { allowVirtualParents = true; }
        var isContained = false;
        if (parent && child) {
            if (allowVirtualParents) {
                isContained = false;
                while (child) {
                    var nextParent = getParent(child);
                    if (nextParent === parent) {
                        isContained = true;
                        break;
                    }
                    child = nextParent;
                }
            }
            else if (parent.contains) {
                isContained = parent.contains(child);
            }
        }
        return isContained;
    }
    exports_16("elementContains", elementContains);
    function setSSR(isEnabled) {
        _isSSR = isEnabled;
    }
    exports_16("setSSR", setSSR);
    function getWindow(rootElement) {
        if (_isSSR) {
            return undefined;
        }
        else {
            return (rootElement &&
                rootElement.ownerDocument &&
                rootElement.ownerDocument.defaultView ?
                rootElement.ownerDocument.defaultView :
                window);
        }
    }
    exports_16("getWindow", getWindow);
    function getDocument(rootElement) {
        if (_isSSR) {
            return undefined;
        }
        else {
            return rootElement && rootElement.ownerDocument ? rootElement.ownerDocument : document;
        }
    }
    exports_16("getDocument", getDocument);
    function getRect(element) {
        var rect;
        if (element) {
            if (element === window) {
                rect = {
                    left: 0,
                    top: 0,
                    width: window.innerWidth,
                    height: window.innerHeight,
                    right: window.innerWidth,
                    bottom: window.innerHeight
                };
            }
            else if (element.getBoundingClientRect) {
                rect = element.getBoundingClientRect();
            }
        }
        return rect;
    }
    exports_16("getRect", getRect);
    function isVirtualElement(element) {
        return element && !!element._virtual;
    }
    return {
        setters:[],
        execute: function() {
            _isSSR = false;
        }
    }
});
System.register("utilities/AutoScroll/AutoScroll", ["utilities/eventGroup/EventGroup", "utilities/scroll", "utilities/dom"], function(exports_17, context_17) {
    "use strict";
    var __moduleName = context_17 && context_17.id;
    var EventGroup_2, scroll_1, dom_1;
    var SCROLL_ITERATION_DELAY, SCROLL_GUTTER_HEIGHT, MAX_SCROLL_VELOCITY, AutoScroll;
    return {
        setters:[
            function (EventGroup_2_1) {
                EventGroup_2 = EventGroup_2_1;
            },
            function (scroll_1_1) {
                scroll_1 = scroll_1_1;
            },
            function (dom_1_1) {
                dom_1 = dom_1_1;
            }],
        execute: function() {
            SCROLL_ITERATION_DELAY = 16;
            SCROLL_GUTTER_HEIGHT = 100;
            MAX_SCROLL_VELOCITY = 15;
            AutoScroll = (function () {
                function AutoScroll(element) {
                    this._events = new EventGroup_2.EventGroup(this);
                    this._scrollableParent = scroll_1.findScrollableParent(element);
                    this._incrementScroll = this._incrementScroll.bind(this);
                    this._scrollRect = dom_1.getRect(this._scrollableParent);
                    if (this._scrollableParent === window) {
                        this._scrollableParent = document.body;
                    }
                    if (this._scrollableParent) {
                        this._events.on(window, 'mousemove', this._onMouseMove, true);
                    }
                }
                AutoScroll.prototype.dispose = function () {
                    this._events.dispose();
                    this._stopScroll();
                };
                AutoScroll.prototype._onMouseMove = function (ev) {
                    var scrollRectTop = this._scrollRect.top;
                    var scrollClientBottom = scrollRectTop + this._scrollRect.height - SCROLL_GUTTER_HEIGHT;
                    if (ev.clientY < (scrollRectTop + SCROLL_GUTTER_HEIGHT)) {
                        this._scrollVelocity = Math.max(-MAX_SCROLL_VELOCITY, -MAX_SCROLL_VELOCITY * ((SCROLL_GUTTER_HEIGHT - (ev.clientY - scrollRectTop)) / SCROLL_GUTTER_HEIGHT));
                    }
                    else if (ev.clientY > scrollClientBottom) {
                        this._scrollVelocity = Math.min(MAX_SCROLL_VELOCITY, MAX_SCROLL_VELOCITY * ((ev.clientY - scrollClientBottom) / SCROLL_GUTTER_HEIGHT));
                    }
                    else {
                        this._scrollVelocity = 0;
                    }
                    if (this._scrollVelocity) {
                        this._startScroll();
                    }
                    else {
                        this._stopScroll();
                    }
                };
                AutoScroll.prototype._startScroll = function () {
                    if (!this._timeoutId) {
                        this._incrementScroll();
                    }
                };
                AutoScroll.prototype._incrementScroll = function () {
                    this._scrollableParent.scrollTop += Math.round(this._scrollVelocity);
                    this._timeoutId = setTimeout(this._incrementScroll, SCROLL_ITERATION_DELAY);
                };
                AutoScroll.prototype._stopScroll = function () {
                    if (this._timeoutId) {
                        clearTimeout(this._timeoutId);
                        delete this._timeoutId;
                    }
                };
                return AutoScroll;
            }());
            exports_17("AutoScroll", AutoScroll);
        }
    }
});
System.register("utilities/KeyCodes", [], function(exports_18, context_18) {
    "use strict";
    var __moduleName = context_18 && context_18.id;
    var KeyCodes;
    return {
        setters:[],
        execute: function() {
            (function (KeyCodes) {
                KeyCodes[KeyCodes["a"] = 65] = "a";
                KeyCodes[KeyCodes["backspace"] = 8] = "backspace";
                KeyCodes[KeyCodes["comma"] = 188] = "comma";
                KeyCodes[KeyCodes["del"] = 46] = "del";
                KeyCodes[KeyCodes["down"] = 40] = "down";
                KeyCodes[KeyCodes["end"] = 35] = "end";
                KeyCodes[KeyCodes["enter"] = 13] = "enter";
                KeyCodes[KeyCodes["escape"] = 27] = "escape";
                KeyCodes[KeyCodes["home"] = 36] = "home";
                KeyCodes[KeyCodes["left"] = 37] = "left";
                KeyCodes[KeyCodes["pageDown"] = 34] = "pageDown";
                KeyCodes[KeyCodes["pageUp"] = 33] = "pageUp";
                KeyCodes[KeyCodes["right"] = 39] = "right";
                KeyCodes[KeyCodes["semicolon"] = 186] = "semicolon";
                KeyCodes[KeyCodes["space"] = 32] = "space";
                KeyCodes[KeyCodes["tab"] = 9] = "tab";
                KeyCodes[KeyCodes["up"] = 38] = "up";
            })(KeyCodes || (KeyCodes = {}));
            exports_18("KeyCodes", KeyCodes);
        }
    }
});
System.register("utilities/Rectangle", [], function(exports_19, context_19) {
    "use strict";
    var __moduleName = context_19 && context_19.id;
    var Rectangle;
    return {
        setters:[],
        execute: function() {
            Rectangle = (function () {
                function Rectangle(left, right, top, bottom) {
                    if (left === void 0) { left = 0; }
                    if (right === void 0) { right = 0; }
                    if (top === void 0) { top = 0; }
                    if (bottom === void 0) { bottom = 0; }
                    this.top = top;
                    this.bottom = bottom;
                    this.left = left;
                    this.right = right;
                }
                Object.defineProperty(Rectangle.prototype, "width", {
                    get: function () {
                        return this.right - this.left;
                    },
                    enumerable: true,
                    configurable: true
                });
                Object.defineProperty(Rectangle.prototype, "height", {
                    get: function () {
                        return this.bottom - this.top;
                    },
                    enumerable: true,
                    configurable: true
                });
                return Rectangle;
            }());
            exports_19("default", Rectangle);
        }
    }
});
System.register("utilities/Rectangle.test", [], function(exports_20, context_20) {
    "use strict";
    var __moduleName = context_20 && context_20.id;
    function areRectanglesEqual(rectangleOne, rectangleTwo) {
        return (parseFloat(rectangleOne.top.toFixed(4)) === parseFloat(rectangleTwo.top.toFixed(4)) && parseFloat(rectangleOne.bottom.toFixed(4)) === parseFloat(rectangleTwo.bottom.toFixed(4)) && parseFloat(rectangleOne.left.toFixed(4)) === parseFloat(rectangleTwo.left.toFixed(4)) && parseFloat(rectangleOne.right.toFixed(4)) === parseFloat(rectangleTwo.right.toFixed(4)));
    }
    exports_20("areRectanglesEqual", areRectanglesEqual);
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("utilities/array", [], function(exports_21, context_21) {
    "use strict";
    var __moduleName = context_21 && context_21.id;
    function findIndex(array, cb) {
        var index = -1;
        for (var i = 0; array && i < array.length; i++) {
            if (cb(array[i], i)) {
                index = i;
                break;
            }
        }
        return index;
    }
    exports_21("findIndex", findIndex);
    function createArray(size, getItem) {
        var array = [];
        for (var i = 0; i < size; i++) {
            array.push(getItem(i));
        }
        return array;
    }
    exports_21("createArray", createArray);
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("utilities/autobind", [], function(exports_22, context_22) {
    "use strict";
    var __moduleName = context_22 && context_22.id;
    function autobind(target, key, descriptor) {
        var fn = descriptor.value;
        return {
            configurable: true,
            get: function () {
                if (this === fn.prototype) {
                    return fn;
                }
                return fn.bind(this);
            },
            set: function (newValue) {
                Object.defineProperty(this, key, {
                    configurable: true,
                    writable: true,
                    enumerable: true,
                    value: newValue
                });
            }
        };
    }
    exports_22("autobind", autobind);
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("utilities/autobind.test", ["utilities/autobind"], function(exports_23, context_23) {
    "use strict";
    var __moduleName = context_23 && context_23.id;
    var autobind_1;
    var expect, Greeter;
    return {
        setters:[
            function (autobind_1_1) {
                autobind_1 = autobind_1_1;
            }],
        execute: function() {
            expect = chai.expect;
            Greeter = (function () {
                function Greeter() {
                    this._hello = 'hello';
                }
                Greeter.prototype.sayHello = function () {
                    return this._hello;
                };
                __decorate([
                    autobind_1.autobind
                ], Greeter.prototype, "sayHello", null);
                return Greeter;
            }());
            describe('autobind', function () {
                it('can bind a method', function () {
                    var greeter = new Greeter();
                    var sayHello = greeter.sayHello;
                    expect(sayHello()).equals('hello', 'autobind did not bind the sayHello method to the object instance.');
                });
            });
        }
    }
});
System.register("utilities/css", [], function(exports_24, context_24) {
    "use strict";
    var __moduleName = context_24 && context_24.id;
    function css() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i - 0] = arguments[_i];
        }
        var classes = [];
        for (var _a = 0, args_1 = args; _a < args_1.length; _a++) {
            var arg = args_1[_a];
            if (arg) {
                if (typeof arg === 'string') {
                    classes.push(arg);
                }
                else {
                    for (var key in arg) {
                        if (arg[key]) {
                            classes.push(key);
                        }
                    }
                }
            }
        }
        return classes.join(' ');
    }
    exports_24("css", css);
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("utilities/dateMath/DateMath", [], function(exports_25, context_25) {
    "use strict";
    var __moduleName = context_25 && context_25.id;
    var DAYS_IN_WEEK, MONTHS_IN_YEAR;
    function addDays(date, days) {
        var result = new Date(date.getTime());
        result.setDate(result.getDate() + days);
        return result;
    }
    exports_25("addDays", addDays);
    function addWeeks(date, weeks) {
        return addDays(date, weeks * DAYS_IN_WEEK);
    }
    exports_25("addWeeks", addWeeks);
    function addMonths(date, months) {
        var result = new Date(date.getTime());
        var newMonth = result.getMonth() + months;
        result.setMonth(newMonth);
        if (result.getMonth() !== ((newMonth % MONTHS_IN_YEAR) + MONTHS_IN_YEAR) % MONTHS_IN_YEAR) {
            result = addDays(result, -result.getDate());
        }
        return result;
    }
    exports_25("addMonths", addMonths);
    function addYears(date, years) {
        var result = new Date(date.getTime());
        result.setFullYear(date.getFullYear() + years);
        if (result.getMonth() !== ((date.getMonth() % MONTHS_IN_YEAR) + MONTHS_IN_YEAR) % MONTHS_IN_YEAR) {
            result = addDays(result, -result.getDate());
        }
        return result;
    }
    exports_25("addYears", addYears);
    function setMonth(date, month) {
        return addMonths(date, month - date.getMonth());
    }
    exports_25("setMonth", setMonth);
    function compareDates(date1, date2) {
        return (date1.getFullYear() === date2.getFullYear()
            && date1.getMonth() === date2.getMonth()
            && date1.getDate() === date2.getDate());
    }
    exports_25("compareDates", compareDates);
    return {
        setters:[],
        execute: function() {
            DAYS_IN_WEEK = 7;
            MONTHS_IN_YEAR = 12;
        }
    }
});
System.register("utilities/dateMath/DateMath.test", ["utilities/dateMath/DateMath"], function(exports_26, context_26) {
    "use strict";
    var __moduleName = context_26 && context_26.id;
    var DateMath;
    var expect, Months;
    return {
        setters:[
            function (DateMath_1) {
                DateMath = DateMath_1;
            }],
        execute: function() {
            expect = chai.expect;
            (function (Months) {
                Months[Months["Jan"] = 0] = "Jan";
                Months[Months["Feb"] = 1] = "Feb";
                Months[Months["Mar"] = 2] = "Mar";
                Months[Months["Apr"] = 3] = "Apr";
                Months[Months["May"] = 4] = "May";
                Months[Months["Jun"] = 5] = "Jun";
                Months[Months["Jul"] = 6] = "Jul";
                Months[Months["Aug"] = 7] = "Aug";
                Months[Months["Sep"] = 8] = "Sep";
                Months[Months["Oct"] = 9] = "Oct";
                Months[Months["Nov"] = 10] = "Nov";
                Months[Months["Dec"] = 11] = "Dec";
            })(Months || (Months = {}));
            describe('DateMath', function () {
                it('can add days', function () {
                    var startDate = new Date(2016, Months.Apr, 1);
                    var result = DateMath.addDays(startDate, 5);
                    var expected = new Date(2016, Months.Apr, 6);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can add days across a month boundary', function () {
                    var startDate = new Date(2016, Months.Mar, 30);
                    var result = DateMath.addDays(startDate, 5);
                    var expected = new Date(2016, Months.Apr, 4);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can add days across multiple month boundaries', function () {
                    var startDate = new Date(2016, Months.Mar, 31);
                    var result = DateMath.addDays(startDate, 65);
                    var expected = new Date(2016, Months.Jun, 4);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can add days across leap day boundaries', function () {
                    var startDate = new Date(2016, Months.Feb, 28);
                    var result = DateMath.addDays(startDate, 2);
                    var expected = new Date(2016, Months.Mar, 1);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can add months', function () {
                    var startDate = new Date(2015, Months.Dec, 31);
                    var result = DateMath.addMonths(startDate, 1);
                    var expected = new Date(2016, Months.Jan, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 2);
                    expected = new Date(2016, Months.Feb, 29);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 3);
                    expected = new Date(2016, Months.Mar, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 4);
                    expected = new Date(2016, Months.Apr, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 5);
                    expected = new Date(2016, Months.May, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 6);
                    expected = new Date(2016, Months.Jun, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 7);
                    expected = new Date(2016, Months.Jul, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 8);
                    expected = new Date(2016, Months.Aug, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 9);
                    expected = new Date(2016, Months.Sep, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 10);
                    expected = new Date(2016, Months.Oct, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 11);
                    expected = new Date(2016, Months.Nov, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 12);
                    expected = new Date(2016, Months.Dec, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, 14);
                    expected = new Date(2017, Months.Feb, 28);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can add years', function () {
                    var startDate = new Date(2016, Months.Feb, 29);
                    var result = DateMath.addYears(startDate, 1);
                    var expected = new Date(2017, Months.Feb, 28);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    startDate = new Date(2016, Months.Feb, 29);
                    result = DateMath.addYears(startDate, 4);
                    expected = new Date(2020, Months.Feb, 29);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    startDate = new Date(2016, Months.Jan, 1);
                    result = DateMath.addYears(startDate, 1);
                    expected = new Date(2017, Months.Jan, 1);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can subtract days', function () {
                    var startDate = new Date(2016, Months.Apr, 30);
                    var result = DateMath.addDays(startDate, -5);
                    var expected = new Date(2016, Months.Apr, 25);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can subtract days across a month boundry', function () {
                    var startDate = new Date(2016, Months.Apr, 1);
                    var result = DateMath.addDays(startDate, -5);
                    var expected = new Date(2016, Months.Mar, 27);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can subtract days across multiple month boundaries', function () {
                    var startDate = new Date(2016, Months.Jul, 4);
                    var result = DateMath.addDays(startDate, -65);
                    var expected = new Date(2016, Months.Apr, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can subtract days across leap day boundaries', function () {
                    var startDate = new Date(2016, Months.Mar, 1);
                    var result = DateMath.addDays(startDate, -2);
                    var expected = new Date(2016, Months.Feb, 28);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can subtract months', function () {
                    var startDate = new Date(2016, Months.Dec, 31);
                    var result = DateMath.addMonths(startDate, -12);
                    var expected = new Date(2015, Months.Dec, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -11);
                    expected = new Date(2016, Months.Jan, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -10);
                    expected = new Date(2016, Months.Feb, 29);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -9);
                    expected = new Date(2016, Months.Mar, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -8);
                    expected = new Date(2016, Months.Apr, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -7);
                    expected = new Date(2016, Months.May, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -6);
                    expected = new Date(2016, Months.Jun, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -5);
                    expected = new Date(2016, Months.Jul, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -4);
                    expected = new Date(2016, Months.Aug, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -3);
                    expected = new Date(2016, Months.Sep, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -2);
                    expected = new Date(2016, Months.Oct, 31);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -1);
                    expected = new Date(2016, Months.Nov, 30);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    result = DateMath.addMonths(startDate, -22);
                    expected = new Date(2015, Months.Feb, 28);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can subtract years', function () {
                    var startDate = new Date(2016, Months.Feb, 29);
                    var result = DateMath.addYears(startDate, -1);
                    var expected = new Date(2015, Months.Feb, 28);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    startDate = new Date(2016, Months.Feb, 29);
                    result = DateMath.addYears(startDate, -4);
                    expected = new Date(2012, Months.Feb, 29);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    startDate = new Date(2016, Months.Jan, 1);
                    result = DateMath.addYears(startDate, -1);
                    expected = new Date(2015, Months.Jan, 1);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can set the month', function () {
                    var startDate = new Date(2016, Months.Jan, 31);
                    var result = DateMath.setMonth(startDate, Months.Feb);
                    var expected = new Date(2016, Months.Feb, 29);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                    startDate = new Date(2016, Months.Jun, 1);
                    result = DateMath.setMonth(startDate, Months.Feb);
                    expected = new Date(2016, Months.Feb, 1);
                    expect(result.getTime(), result.toDateString()).to.be.equal(expected.getTime());
                });
                it('can compare dates', function () {
                    var date1 = new Date(2016, 4, 1);
                    var date2 = new Date(2016, 4, 1);
                    expect(DateMath.compareDates(date1, date2)).to.be.true;
                    date1 = new Date(2016, 4, 1, 12, 30, 0);
                    date2 = new Date(2016, 4, 1, 10, 0, 0);
                    expect(DateMath.compareDates(date1, date2)).to.be.true;
                    date1 = new Date(2016, 4, 1);
                    date2 = new Date(2016, 4, 2);
                    expect(DateMath.compareDates(date1, date2)).to.be.false;
                    date1 = new Date(2016, 4, 1);
                    date2 = new Date(2016, 5, 1);
                    expect(DateMath.compareDates(date1, date2)).to.be.false;
                    date1 = new Date(2016, 4, 1);
                    date2 = new Date(2017, 4, 1);
                    expect(DateMath.compareDates(date1, date2)).to.be.false;
                });
            });
        }
    }
});
System.register("utilities/hoist", [], function(exports_27, context_27) {
    "use strict";
    var __moduleName = context_27 && context_27.id;
    var REACT_LIFECYCLE_EXCLUSIONS;
    function hoistMethods(destination, source, exclusions) {
        if (exclusions === void 0) { exclusions = REACT_LIFECYCLE_EXCLUSIONS; }
        var hoisted = [];
        var _loop_1 = function(methodName) {
            if (typeof source[methodName] === 'function' &&
                destination[methodName] === undefined &&
                (!exclusions || exclusions.indexOf(methodName) === -1)) {
                hoisted.push(methodName);
                destination[methodName] = function () { source[methodName].apply(source, arguments); };
            }
        };
        for (var methodName in source) {
            _loop_1(methodName);
        }
        return hoisted;
    }
    exports_27("hoistMethods", hoistMethods);
    function unhoistMethods(source, methodNames) {
        methodNames
            .forEach(function (methodName) { return delete source[methodName]; });
    }
    exports_27("unhoistMethods", unhoistMethods);
    return {
        setters:[],
        execute: function() {
            REACT_LIFECYCLE_EXCLUSIONS = [
                'setState',
                'render',
                'componentWillMount',
                'componentDidMount',
                'componentWillReceiveProps',
                'shouldComponentUpdate',
                'componentWillUpdate',
                'componentDidUpdate',
                'componentWillUnmount'
            ];
        }
    }
});
System.register("utilities/decorators/BaseDecorator", ["utilities/hoist", "common/BaseComponent"], function(exports_28, context_28) {
    "use strict";
    var __moduleName = context_28 && context_28.id;
    var hoist_1, BaseComponent_1;
    var BaseDecorator;
    return {
        setters:[
            function (hoist_1_1) {
                hoist_1 = hoist_1_1;
            },
            function (BaseComponent_1_1) {
                BaseComponent_1 = BaseComponent_1_1;
            }],
        execute: function() {
            BaseDecorator = (function (_super) {
                __extends(BaseDecorator, _super);
                function BaseDecorator() {
                    _super.call(this);
                    this._updateComposedComponentRef = this._updateComposedComponentRef.bind(this);
                }
                BaseDecorator.prototype._updateComposedComponentRef = function (composedComponentInstance) {
                    this._composedComponentInstance = composedComponentInstance;
                    if (composedComponentInstance) {
                        this._hoisted = hoist_1.hoistMethods(this, composedComponentInstance);
                    }
                    else if (this._hoisted) {
                        hoist_1.unhoistMethods(this, this._hoisted);
                    }
                };
                return BaseDecorator;
            }(BaseComponent_1.BaseComponent));
            exports_28("BaseDecorator", BaseDecorator);
        }
    }
});
System.register("utilities/dom.test", ["utilities/dom"], function(exports_29, context_29) {
    "use strict";
    var __moduleName = context_29 && context_29.id;
    var dom_2;
    var expect, unattachedSvg, unattachedDiv, parentDiv, childDiv;
    return {
        setters:[
            function (dom_2_1) {
                dom_2 = dom_2_1;
            }],
        execute: function() {
            expect = chai.expect;
            unattachedSvg = document.createElement('svg');
            unattachedDiv = document.createElement('div');
            parentDiv = document.createElement('div');
            childDiv = document.createElement('div');
            parentDiv.appendChild(childDiv);
            describe('elementContains', function () {
                it('can find a child', function () {
                    expect(dom_2.elementContains(parentDiv, childDiv)).equals(true);
                });
                it('can return false on an unattached child', function () {
                    expect(dom_2.elementContains(parentDiv, unattachedDiv)).equals(false);
                });
                it('can return false on a null child', function () {
                    expect(dom_2.elementContains(parentDiv, null)).equals(false);
                });
                it('can return false on a null parent', function () {
                    expect(dom_2.elementContains(null, null)).equals(false);
                });
                it('can return false when parent is an svg', function () {
                    expect(dom_2.elementContains(unattachedSvg, unattachedDiv)).equals(false);
                });
            });
            describe('getParent', function () {
                it('returns correct parent for inner SVG elements', function () {
                    var childSvg = document.createElement('svg');
                    var svgRectangle = document.createElement('rect');
                    childSvg.appendChild(svgRectangle);
                    parentDiv.appendChild(childSvg);
                    expect(dom_2.getParent(svgRectangle)).equals(childSvg);
                    expect(dom_2.getParent(childSvg)).equals(parentDiv);
                });
            });
        }
    }
});
System.register("utilities/dragdrop/interfaces", [], function(exports_30, context_30) {
    "use strict";
    var __moduleName = context_30 && context_30.id;
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("utilities/dragdrop/index", ['./DragDropHelper'], function(exports_31, context_31) {
    "use strict";
    var __moduleName = context_31 && context_31.id;
    function exportStar_1(m) {
        var exports = {};
        for(var n in m) {
            if (n !== "default") exports[n] = m[n];
        }
        exports_31(exports);
    }
    return {
        setters:[
            function (DragDropHelper_1_1) {
                exportStar_1(DragDropHelper_1_1);
            }],
        execute: function() {
        }
    }
});
System.register("utilities/eventGroup/EventGroup.test", ["utilities/eventGroup/EventGroup"], function(exports_32, context_32) {
    "use strict";
    var __moduleName = context_32 && context_32.id;
    var EventGroup_3;
    var expect;
    return {
        setters:[
            function (EventGroup_3_1) {
                EventGroup_3 = EventGroup_3_1;
            }],
        execute: function() {
            expect = chai.expect;
            describe('EventGroup', function () {
                it('can observe an HTML element event', function () {
                    var timesCalled = 0;
                    var sourceButton = document.createElement('button');
                    var parent = {
                        cb: function () {
                            timesCalled++;
                        }
                    };
                    var eg = new EventGroup_3.EventGroup(parent);
                    var ev = document.createEvent('HTMLEvents');
                    eg.on(sourceButton, 'click', parent.cb);
                    ev.initEvent('click', true, true);
                    sourceButton.dispatchEvent(ev);
                    expect(timesCalled).to.equal(1);
                    sourceButton.dispatchEvent(ev);
                    expect(timesCalled).to.equal(2);
                    eg.dispose();
                    sourceButton.dispatchEvent(ev);
                    expect(timesCalled).to.equal(2);
                });
                it('can observe an object event', function () {
                    var timesCalled = 0;
                    var sourceObject = {};
                    var parent = {
                        cb: function () {
                            timesCalled++;
                        }
                    };
                    var parentEvents = new EventGroup_3.EventGroup(parent);
                    var sourceEvents = new EventGroup_3.EventGroup(sourceObject);
                    sourceEvents.declare(['foo', 'bar']);
                    expect(EventGroup_3.EventGroup.isDeclared(sourceObject, 'foo')).to.equal(true);
                    expect(EventGroup_3.EventGroup.isDeclared(sourceObject, 'bar')).to.equal(true);
                    expect(EventGroup_3.EventGroup.isDeclared(sourceObject, 'baz')).to.equal(false);
                    parentEvents.on(sourceObject, 'foo, bar', parent.cb);
                    expect(EventGroup_3.EventGroup.isObserved(sourceObject, 'foo')).to.equal(true);
                    expect(EventGroup_3.EventGroup.isObserved(sourceObject, 'bar')).to.equal(true);
                    expect(EventGroup_3.EventGroup.isObserved(sourceObject, 'baz')).to.equal(false);
                    sourceEvents.raise('foo');
                    expect(timesCalled).to.equal(1);
                    sourceEvents.raise('bar');
                    expect(timesCalled).to.equal(2);
                    parentEvents.dispose();
                    sourceEvents.raise('thing');
                    expect(timesCalled).to.equal(2);
                });
                it('can bubble object events', function () {
                    var rootCalled = 0;
                    var childCalled = 0;
                    var grandChildCalled = 0;
                    var childResponse = true;
                    var root = {
                        cb: function () {
                            rootCalled++;
                        }
                    };
                    var child = {
                        parent: root,
                        cb: function () {
                            childCalled++;
                            return childResponse;
                        }
                    };
                    var grandChild = {
                        parent: child,
                        cb: function () {
                            grandChildCalled++;
                        }
                    };
                    var rootEvents = new EventGroup_3.EventGroup(root);
                    var childEvents = new EventGroup_3.EventGroup(child);
                    var grandChildEvents = new EventGroup_3.EventGroup(grandChild);
                    rootEvents.on(root, 'foo', root.cb);
                    childEvents.on(child, 'foo', child.cb);
                    grandChildEvents.on(grandChild, 'foo', grandChild.cb);
                    grandChildEvents.raise('foo', null, true);
                    expect(rootCalled).to.equal(1);
                    expect(childCalled).to.equal(1);
                    expect(grandChildCalled).to.equal(1);
                    childResponse = false;
                    grandChildEvents.raise('foo', null, true);
                    expect(rootCalled).to.equal(1);
                    expect(childCalled).to.equal(2);
                    expect(grandChildCalled).to.equal(2);
                    rootEvents.dispose();
                    childEvents.dispose();
                    grandChildEvents.dispose();
                    grandChildEvents.raise('foo', null, true);
                    expect(rootCalled).to.equal(1);
                    expect(childCalled).to.equal(2);
                    expect(grandChildCalled).to.equal(2);
                });
                it('can cancelBubble/preventDefault if false is returned on an element event callback', function () {
                    var rootCalled = 0;
                    var childCalled = 0;
                    var childResponse = true;
                    var rootDiv = document.createElement('div');
                    var childDiv = document.createElement('div');
                    var grandChildButton = document.createElement('button');
                    var parent = {
                        onRootClick: function () {
                            rootCalled++;
                        },
                        onChildClick: function () {
                            childCalled++;
                            return childResponse;
                        }
                    };
                    var parentEvents = new EventGroup_3.EventGroup(parent);
                    parentEvents.on(childDiv, 'click', parent.onChildClick);
                    parentEvents.on(rootDiv, 'click', parent.onRootClick);
                    document.body.appendChild(rootDiv).appendChild(childDiv).appendChild(grandChildButton);
                    try {
                        var ev = document.createEvent('HTMLEvents');
                        ev.initEvent('click', true, true);
                        grandChildButton.dispatchEvent(ev);
                        expect(childCalled).to.equal(1, 'child not 1');
                        expect(rootCalled).to.equal(1);
                        childResponse = false;
                        grandChildButton.dispatchEvent(ev);
                        expect(childCalled).to.equal(2);
                        expect(rootCalled).to.equal(1);
                        parentEvents.dispose();
                        grandChildButton.dispatchEvent(ev);
                        expect(childCalled).to.equal(2);
                        expect(rootCalled).to.equal(1);
                    }
                    finally {
                        document.body.removeChild(rootDiv);
                    }
                });
                it('can selectively remove event handlers', function () {
                    var cb1Called = 0;
                    var cb2Called = 0;
                    var sourceObject = {};
                    var parent = {
                        cb1: function () {
                            cb1Called++;
                        },
                        cb2: function () {
                            cb2Called++;
                        }
                    };
                    var parentEvents = new EventGroup_3.EventGroup(parent);
                    var sourceEvents = new EventGroup_3.EventGroup(sourceObject);
                    parentEvents.on(sourceObject, 'foo', parent.cb1);
                    parentEvents.on(sourceObject, 'foo', parent.cb2);
                    sourceEvents.raise('foo');
                    expect(cb1Called).to.equal(1);
                    expect(cb1Called).to.equal(1);
                    parentEvents.off(sourceObject, 'foo', parent.cb1);
                    sourceEvents.raise('foo');
                    expect(cb1Called).to.equal(1);
                    expect(cb2Called).to.equal(2);
                    parentEvents.on(sourceObject, 'foo', parent.cb1);
                    sourceEvents.raise('foo');
                    expect(cb1Called).to.equal(2);
                    expect(cb2Called).to.equal(3);
                    parentEvents.off(sourceObject, 'foo');
                    sourceEvents.raise('foo');
                    expect(cb1Called).to.equal(2);
                    expect(cb2Called).to.equal(3);
                    parentEvents.on(sourceObject, 'foo', parent.cb1);
                    parentEvents.on(sourceObject, 'foo', parent.cb2);
                    sourceEvents.raise('foo');
                    expect(cb1Called).to.equal(3);
                    expect(cb2Called).to.equal(4);
                    parentEvents.off(sourceObject);
                    sourceEvents.raise('foo');
                    expect(cb1Called).to.equal(3);
                    expect(cb2Called).to.equal(4);
                });
                it('can raise custom html events', function () {
                    var timesCalled = 0;
                    var sourceButton = document.createElement('button');
                    var parent = {
                        cb: function () {
                            timesCalled++;
                        }
                    };
                    var eg = new EventGroup_3.EventGroup(parent);
                    eg.on(sourceButton, 'foobar', parent.cb);
                    EventGroup_3.EventGroup.raise(sourceButton, 'foobar');
                    expect(timesCalled).to.equal(1);
                    EventGroup_3.EventGroup.raise(sourceButton, 'foobar');
                    expect(timesCalled).to.equal(2);
                    eg.dispose();
                    EventGroup_3.EventGroup.raise(sourceButton, 'foobar');
                    expect(timesCalled).to.equal(2);
                });
            });
        }
    }
});
System.register("utilities/focus", ["utilities/dom"], function(exports_33, context_33) {
    "use strict";
    var __moduleName = context_33 && context_33.id;
    var dom_3;
    var IS_FOCUSABLE_ATTRIBUTE, IS_VISIBLE_ATTRIBUTE, FOCUSZONE_ID_ATTRIBUTE;
    function getFirstFocusable(rootElement, currentElement, includeElementsInFocusZones) {
        return getNextElement(rootElement, currentElement, true, false, false, includeElementsInFocusZones);
    }
    exports_33("getFirstFocusable", getFirstFocusable);
    function getLastFocusable(rootElement, currentElement, includeElementsInFocusZones) {
        return getPreviousElement(rootElement, currentElement, true, false, true, includeElementsInFocusZones);
    }
    exports_33("getLastFocusable", getLastFocusable);
    function focusFirstChild(rootElement) {
        var element = getNextElement(rootElement, rootElement, true, false, false, true);
        if (element) {
            element.focus();
            return true;
        }
        return false;
    }
    exports_33("focusFirstChild", focusFirstChild);
    function getPreviousElement(rootElement, currentElement, checkNode, suppressParentTraversal, traverseChildren, includeElementsInFocusZones) {
        if (!currentElement ||
            currentElement === rootElement) {
            return null;
        }
        var isCurrentElementVisible = isElementVisible(currentElement);
        if (traverseChildren && (includeElementsInFocusZones || !isElementFocusZone(currentElement)) && isCurrentElementVisible) {
            var childMatch = getPreviousElement(rootElement, currentElement.lastElementChild, true, true, true, includeElementsInFocusZones);
            if (childMatch) {
                return childMatch;
            }
        }
        if (checkNode && isCurrentElementVisible && isElementTabbable(currentElement)) {
            return currentElement;
        }
        var siblingMatch = getPreviousElement(rootElement, currentElement.previousElementSibling, true, true, true, includeElementsInFocusZones);
        if (siblingMatch) {
            return siblingMatch;
        }
        if (!suppressParentTraversal) {
            return getPreviousElement(rootElement, currentElement.parentElement, true, false, false, includeElementsInFocusZones);
        }
        return null;
    }
    exports_33("getPreviousElement", getPreviousElement);
    function getNextElement(rootElement, currentElement, checkNode, suppressParentTraversal, suppressChildTraversal, includeElementsInFocusZones) {
        if (!currentElement ||
            (currentElement === rootElement && suppressChildTraversal)) {
            return null;
        }
        var isCurrentElementVisible = isElementVisible(currentElement);
        if (checkNode && isCurrentElementVisible && isElementTabbable(currentElement)) {
            return currentElement;
        }
        if (!suppressChildTraversal && isCurrentElementVisible && (includeElementsInFocusZones || !isElementFocusZone(currentElement))) {
            var childMatch = getNextElement(rootElement, currentElement.firstElementChild, true, true, false, includeElementsInFocusZones);
            if (childMatch) {
                return childMatch;
            }
        }
        if (currentElement === rootElement) {
            return null;
        }
        var siblingMatch = getNextElement(rootElement, currentElement.nextElementSibling, true, true, false, includeElementsInFocusZones);
        if (siblingMatch) {
            return siblingMatch;
        }
        if (!suppressParentTraversal) {
            return getNextElement(rootElement, currentElement.parentElement, false, false, true, includeElementsInFocusZones);
        }
        return null;
    }
    exports_33("getNextElement", getNextElement);
    function isElementVisible(element) {
        if (!element || !element.getAttribute) {
            return false;
        }
        var visibilityAttribute = element.getAttribute(IS_VISIBLE_ATTRIBUTE);
        if (visibilityAttribute !== null && visibilityAttribute !== undefined) {
            return visibilityAttribute === 'true';
        }
        return (element.offsetHeight !== 0 ||
            element.offsetParent !== null ||
            element.isVisible === true);
    }
    exports_33("isElementVisible", isElementVisible);
    function isElementTabbable(element) {
        return (!!element &&
            (element.tagName === 'A' ||
                (element.tagName === 'BUTTON' && !element.disabled) ||
                (element.tagName === 'INPUT' && !element.disabled) ||
                (element.tagName === 'TEXTAREA' && !element.disabled) ||
                (element.getAttribute && element.getAttribute(IS_FOCUSABLE_ATTRIBUTE) === 'true')));
    }
    exports_33("isElementTabbable", isElementTabbable);
    function isElementFocusZone(element) {
        return element && !!element.getAttribute(FOCUSZONE_ID_ATTRIBUTE);
    }
    exports_33("isElementFocusZone", isElementFocusZone);
    function doesElementContainFocus(element) {
        var currentActiveElement = dom_3.getDocument(element).activeElement;
        if (currentActiveElement && dom_3.elementContains(element, currentActiveElement)) {
            return true;
        }
        return false;
    }
    exports_33("doesElementContainFocus", doesElementContainFocus);
    return {
        setters:[
            function (dom_3_1) {
                dom_3 = dom_3_1;
            }],
        execute: function() {
            IS_FOCUSABLE_ATTRIBUTE = 'data-is-focusable';
            IS_VISIBLE_ATTRIBUTE = 'data-is-visible';
            FOCUSZONE_ID_ATTRIBUTE = 'data-focuszone-id';
        }
    }
});
System.register("utilities/math", [], function(exports_34, context_34) {
    "use strict";
    var __moduleName = context_34 && context_34.id;
    function getDistanceBetweenPoints(point1, point2) {
        var distance = Math.sqrt(Math.pow(point1.x - point2.x, 2) + Math.pow(point1.y - point2.y, 2));
        return distance;
    }
    exports_34("getDistanceBetweenPoints", getDistanceBetweenPoints);
    return {
        setters:[],
        execute: function() {
        }
    }
});
System.register("utilities/object", [], function(exports_35, context_35) {
    "use strict";
    var __moduleName = context_35 && context_35.id;
    var CURRENT_ID_PROPERTY, _global;
    function checkProperties(a, b) {
        for (var propName in a) {
            if (a.hasOwnProperty(propName)) {
                if (!b.hasOwnProperty(propName) || (b[propName] !== a[propName])) {
                    return false;
                }
            }
        }
        return true;
    }
    function shallowCompare(a, b) {
        return checkProperties(a, b) && checkProperties(b, a);
    }
    exports_35("shallowCompare", shallowCompare);
    function assign(target) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        return filteredAssign.apply(this, [null, target].concat(args));
    }
    exports_35("assign", assign);
    function filteredAssign(isAllowed, target) {
        var args = [];
        for (var _i = 2; _i < arguments.length; _i++) {
            args[_i - 2] = arguments[_i];
        }
        target = target || {};
        for (var _a = 0, args_2 = args; _a < args_2.length; _a++) {
            var sourceObject = args_2[_a];
            if (sourceObject) {
                for (var propName in sourceObject) {
                    if (sourceObject.hasOwnProperty(propName) &&
                        !isAllowed || isAllowed(propName)) {
                        target[propName] = sourceObject[propName];
                    }
                }
            }
        }
        return target;
    }
    exports_35("filteredAssign", filteredAssign);
    function getId(prefix) {
        var index = _global[CURRENT_ID_PROPERTY]++;
        return (prefix || '') + index;
    }
    exports_35("getId", getId);
    return {
        setters:[],
        execute: function() {
            CURRENT_ID_PROPERTY = '__currentId__';
            _global = (typeof window !== 'undefined' && window) || process;
            if (_global[CURRENT_ID_PROPERTY] === undefined) {
                _global[CURRENT_ID_PROPERTY] = 0;
            }
        }
    }
});
System.register("utilities/object.test", ["utilities/object"], function(exports_36, context_36) {
    "use strict";
    var __moduleName = context_36 && context_36.id;
    var object_1;
    var assert, expect;
    return {
        setters:[
            function (object_1_1) {
                object_1 = object_1_1;
            }],
        execute: function() {
            assert = chai.assert, expect = chai.expect;
            describe('assign', function () {
                it('can copy an object', function () {
                    var source = {
                        a: 1,
                        b: 'string',
                        c: {
                            d: 2
                        }
                    };
                    var resultTarget = {};
                    var result = object_1.assign(resultTarget, source);
                    assert(result !== source, 'result was same as source');
                    assert(result === resultTarget, 'target was not returned');
                    expect(result).to.eql(source, 'result did not equal source');
                });
            });
            describe('filteredAssign', function () {
                it('can copy an object but avoid copying some parameters', function () {
                    var source = {
                        a: 1,
                        b: 'string'
                    };
                    var result = object_1.filteredAssign(function (propName) { return propName !== 'b'; }, {}, source);
                    expect(result.a).to.equal(1);
                    expect(result.b).to.equal(undefined, 'b was not excluded');
                });
            });
        }
    }
});
System.register("utilities/positioning", ["common/DirectionalHint", "utilities/Rectangle", "utilities/scroll", "utilities/object"], function(exports_37, context_37) {
    "use strict";
    var __moduleName = context_37 && context_37.id;
    var DirectionalHint_1, Rectangle_1, scroll_2, object_2;
    var RectangleEdge, SLIDE_ANIMATIONS, PositionData, DirectionalDictionary, CoverDictionary, OppositeEdgeDictionary, positioningFunctions;
    function getRelativePositions(props, hostElement, calloutElement) {
        var beakWidth = !props.isBeakVisible ? 0 : props.beakWidth;
        var borderWidth = positioningFunctions._getBorderSize(calloutElement);
        var gap = positioningFunctions._calculateActualBeakWidthInPixels(beakWidth) / 2 + (props.gapSpace ? props.gapSpace : 0);
        var boundingRect = props.bounds ?
            positioningFunctions._getRectangleFromIRect(props.bounds) :
            new Rectangle_1.default(0, window.innerWidth - scroll_2.getScrollbarWidth(), 0, window.innerHeight);
        var targetRect = props.target ? positioningFunctions._getTargetRect(boundingRect, props.target) : positioningFunctions._getTargetRectDEPRECATED(boundingRect, props.targetElement, props.creationEvent, props.targetPoint, props.useTargetPoint);
        var positionData = positioningFunctions._getPositionData(props.directionalHint, targetRect, boundingRect, props.coverTarget);
        var positionedCallout = positioningFunctions._positionCalloutWithinBounds(positioningFunctions._getRectangleFromHTMLElement(calloutElement), targetRect, boundingRect, positionData, gap, props.coverTarget);
        var beakPositioned = positioningFunctions._positionBeak(beakWidth, positionedCallout, targetRect, borderWidth);
        var finalizedCallout = positioningFunctions._finalizeCalloutPosition(positionedCallout.calloutRectangle, hostElement);
        return {
            calloutPosition: { top: finalizedCallout.top, left: finalizedCallout.left },
            beakPosition: { top: beakPositioned.top, left: beakPositioned.left, display: 'block' },
            directionalClassName: SLIDE_ANIMATIONS[positionedCallout.targetEdge],
            submenuDirection: positionedCallout.calloutEdge === RectangleEdge.right ? DirectionalHint_1.DirectionalHint.leftBottomEdge : DirectionalHint_1.DirectionalHint.rightBottomEdge
        };
    }
    exports_37("getRelativePositions", getRelativePositions);
    return {
        setters:[
            function (DirectionalHint_1_1) {
                DirectionalHint_1 = DirectionalHint_1_1;
            },
            function (Rectangle_1_1) {
                Rectangle_1 = Rectangle_1_1;
            },
            function (scroll_2_1) {
                scroll_2 = scroll_2_1;
            },
            function (object_2_1) {
                object_2 = object_2_1;
            }],
        execute: function() {
            (function (RectangleEdge) {
                RectangleEdge[RectangleEdge["top"] = 0] = "top";
                RectangleEdge[RectangleEdge["bottom"] = 1] = "bottom";
                RectangleEdge[RectangleEdge["left"] = 2] = "left";
                RectangleEdge[RectangleEdge["right"] = 3] = "right";
            })(RectangleEdge || (RectangleEdge = {}));
            exports_37("RectangleEdge", RectangleEdge);
            SLIDE_ANIMATIONS = (_a = {},
                _a[RectangleEdge.top] = 'slideUpIn20',
                _a[RectangleEdge.bottom] = 'slideDownIn20',
                _a[RectangleEdge.left] = 'slideLeftIn20',
                _a[RectangleEdge.right] = 'slideRightIn20',
                _a
            );
            PositionData = (function () {
                function PositionData(calloutDirection, targetDirection, calloutPercent, targetPercent, beakPercent, isAuto) {
                    this.calloutDirection = calloutDirection;
                    this.targetDirection = targetDirection;
                    this.calloutPercent = calloutPercent;
                    this.targetPercent = targetPercent;
                    this.beakPercent = beakPercent;
                    this.isAuto = isAuto;
                }
                return PositionData;
            }());
            exports_37("PositionData", PositionData);
            DirectionalDictionary = (_b = {},
                _b[DirectionalHint_1.DirectionalHint.topLeftEdge] = new PositionData(RectangleEdge.bottom, RectangleEdge.top, 0, 0, 50, false),
                _b[DirectionalHint_1.DirectionalHint.topCenter] = new PositionData(RectangleEdge.bottom, RectangleEdge.top, 50, 50, 50, false),
                _b[DirectionalHint_1.DirectionalHint.topRightEdge] = new PositionData(RectangleEdge.bottom, RectangleEdge.top, 100, 100, 50, false),
                _b[DirectionalHint_1.DirectionalHint.topAutoEdge] = new PositionData(RectangleEdge.bottom, RectangleEdge.top, 0, 0, 50, true),
                _b[DirectionalHint_1.DirectionalHint.bottomLeftEdge] = new PositionData(RectangleEdge.top, RectangleEdge.bottom, 0, 0, 50, false),
                _b[DirectionalHint_1.DirectionalHint.bottomCenter] = new PositionData(RectangleEdge.top, RectangleEdge.bottom, 50, 50, 50, false),
                _b[DirectionalHint_1.DirectionalHint.bottomRightEdge] = new PositionData(RectangleEdge.top, RectangleEdge.bottom, 100, 100, 50, false),
                _b[DirectionalHint_1.DirectionalHint.bottomAutoEdge] = new PositionData(RectangleEdge.top, RectangleEdge.bottom, 0, 0, 50, true),
                _b[DirectionalHint_1.DirectionalHint.leftTopEdge] = new PositionData(RectangleEdge.right, RectangleEdge.left, 0, 0, 50, false),
                _b[DirectionalHint_1.DirectionalHint.leftCenter] = new PositionData(RectangleEdge.right, RectangleEdge.left, 50, 50, 50, false),
                _b[DirectionalHint_1.DirectionalHint.leftBottomEdge] = new PositionData(RectangleEdge.right, RectangleEdge.left, 100, 100, 50, false),
                _b[DirectionalHint_1.DirectionalHint.rightTopEdge] = new PositionData(RectangleEdge.left, RectangleEdge.right, 0, 0, 50, false),
                _b[DirectionalHint_1.DirectionalHint.rightCenter] = new PositionData(RectangleEdge.left, RectangleEdge.right, 50, 50, 50, false),
                _b[DirectionalHint_1.DirectionalHint.rightBottomEdge] = new PositionData(RectangleEdge.left, RectangleEdge.right, 100, 100, 50, false),
                _b
            );
            CoverDictionary = (_c = {},
                _c[DirectionalHint_1.DirectionalHint.topLeftEdge] = new PositionData(RectangleEdge.top, RectangleEdge.top, 0, 0, 50, false),
                _c[DirectionalHint_1.DirectionalHint.topCenter] = new PositionData(RectangleEdge.top, RectangleEdge.top, 50, 50, 50, false),
                _c[DirectionalHint_1.DirectionalHint.topRightEdge] = new PositionData(RectangleEdge.top, RectangleEdge.top, 100, 100, 50, false),
                _c[DirectionalHint_1.DirectionalHint.topAutoEdge] = new PositionData(RectangleEdge.top, RectangleEdge.top, 0, 0, 50, true),
                _c[DirectionalHint_1.DirectionalHint.bottomLeftEdge] = new PositionData(RectangleEdge.bottom, RectangleEdge.bottom, 0, 0, 50, false),
                _c[DirectionalHint_1.DirectionalHint.bottomCenter] = new PositionData(RectangleEdge.bottom, RectangleEdge.bottom, 50, 50, 50, false),
                _c[DirectionalHint_1.DirectionalHint.bottomRightEdge] = new PositionData(RectangleEdge.bottom, RectangleEdge.bottom, 100, 100, 50, false),
                _c[DirectionalHint_1.DirectionalHint.bottomAutoEdge] = new PositionData(RectangleEdge.bottom, RectangleEdge.bottom, 0, 0, 50, true),
                _c[DirectionalHint_1.DirectionalHint.leftTopEdge] = new PositionData(RectangleEdge.left, RectangleEdge.left, 0, 0, 50, false),
                _c[DirectionalHint_1.DirectionalHint.leftCenter] = new PositionData(RectangleEdge.left, RectangleEdge.left, 50, 50, 50, false),
                _c[DirectionalHint_1.DirectionalHint.leftBottomEdge] = new PositionData(RectangleEdge.left, RectangleEdge.left, 100, 100, 50, false),
                _c[DirectionalHint_1.DirectionalHint.rightTopEdge] = new PositionData(RectangleEdge.right, RectangleEdge.right, 0, 0, 50, false),
                _c[DirectionalHint_1.DirectionalHint.rightCenter] = new PositionData(RectangleEdge.right, RectangleEdge.right, 50, 50, 50, false),
                _c[DirectionalHint_1.DirectionalHint.rightBottomEdge] = new PositionData(RectangleEdge.right, RectangleEdge.right, 100, 100, 50, false),
                _c
            );
            OppositeEdgeDictionary = (_d = {},
                _d[RectangleEdge.top] = RectangleEdge.bottom,
                _d[RectangleEdge.bottom] = RectangleEdge.top,
                _d[RectangleEdge.right] = RectangleEdge.left,
                _d[RectangleEdge.left] = RectangleEdge.right,
                _d
            );
            (function (positioningFunctions) {
                function _getTargetRect(bounds, target) {
                    var targetRectangle;
                    if (target.preventDefault) {
                        var ev = target;
                        targetRectangle = new Rectangle_1.default(ev.clientX, ev.clientX, ev.clientY, ev.clientY);
                    }
                    else {
                        targetRectangle = _getRectangleFromHTMLElement(target);
                    }
                    if (!_isRectangleWithinBounds(targetRectangle, bounds)) {
                        var outOfBounds = _getOutOfBoundsEdges(targetRectangle, bounds);
                        for (var _i = 0, outOfBounds_1 = outOfBounds; _i < outOfBounds_1.length; _i++) {
                            var direction = outOfBounds_1[_i];
                            targetRectangle[RectangleEdge[direction]] = bounds[RectangleEdge[direction]];
                        }
                    }
                    return targetRectangle;
                }
                positioningFunctions._getTargetRect = _getTargetRect;
                function _getTargetRectDEPRECATED(bounds, targetElement, ev, targetPoint, isTargetPoint) {
                    var targetRectangle;
                    if (isTargetPoint) {
                        if (targetPoint) {
                            targetRectangle = new Rectangle_1.default(targetPoint.x, targetPoint.x, targetPoint.y, targetPoint.y);
                        }
                        else {
                            targetRectangle = new Rectangle_1.default(ev.clientX, ev.clientX, ev.clientY, ev.clientY);
                        }
                    }
                    else {
                        if (!targetElement) {
                            if (ev && ev.target) {
                                targetRectangle = _getRectangleFromHTMLElement(ev.target);
                            }
                            targetRectangle = new Rectangle_1.default();
                        }
                        else {
                            targetRectangle = _getRectangleFromHTMLElement(targetElement);
                        }
                    }
                    if (!_isRectangleWithinBounds(targetRectangle, bounds)) {
                        var outOfBounds = _getOutOfBoundsEdges(targetRectangle, bounds);
                        for (var _i = 0, outOfBounds_2 = outOfBounds; _i < outOfBounds_2.length; _i++) {
                            var direction = outOfBounds_2[_i];
                            targetRectangle[RectangleEdge[direction]] = bounds[RectangleEdge[direction]];
                        }
                    }
                    return targetRectangle;
                }
                positioningFunctions._getTargetRectDEPRECATED = _getTargetRectDEPRECATED;
                function _getRectangleFromHTMLElement(element) {
                    var clientRect = element.getBoundingClientRect();
                    return new Rectangle_1.default(clientRect.left, clientRect.right, clientRect.top, clientRect.bottom);
                }
                positioningFunctions._getRectangleFromHTMLElement = _getRectangleFromHTMLElement;
                function _positionCalloutWithinBounds(calloutRectangle, targetRectangle, boundingRectangle, directionalInfo, gap, coverTarget) {
                    if (gap === void 0) { gap = 0; }
                    var estimatedRectangle = _moveRectangleToAnchorRectangle(calloutRectangle, directionalInfo.calloutDirection, directionalInfo.calloutPercent, targetRectangle, directionalInfo.targetDirection, directionalInfo.targetPercent, gap);
                    if (_isRectangleWithinBounds(estimatedRectangle, boundingRectangle)) {
                        return { calloutRectangle: estimatedRectangle, calloutEdge: directionalInfo.calloutDirection, targetEdge: directionalInfo.targetDirection, alignPercent: directionalInfo.calloutPercent, beakPercent: directionalInfo.beakPercent };
                    }
                    else {
                        return _getBestRectangleFitWithinBounds(estimatedRectangle, targetRectangle, boundingRectangle, directionalInfo, gap, coverTarget);
                    }
                }
                positioningFunctions._positionCalloutWithinBounds = _positionCalloutWithinBounds;
                function _getBestRectangleFitWithinBounds(estimatedPosition, targetRectangle, boundingRectangle, directionalInfo, gap, coverTarget) {
                    var callout = {
                        calloutRectangle: estimatedPosition,
                        calloutEdge: directionalInfo.calloutDirection,
                        targetEdge: directionalInfo.targetDirection,
                        alignPercent: directionalInfo.calloutPercent,
                        beakPercent: directionalInfo.beakPercent
                    };
                    if (!_canRectangleFitWithinBounds(estimatedPosition, boundingRectangle)) {
                        return callout;
                    }
                    if (!coverTarget) {
                        callout = _flipRectangleToFit(callout, targetRectangle, directionalInfo.targetPercent, boundingRectangle, gap);
                    }
                    var outOfBounds = _getOutOfBoundsEdges(callout.calloutRectangle, boundingRectangle);
                    for (var _i = 0, outOfBounds_3 = outOfBounds; _i < outOfBounds_3.length; _i++) {
                        var direction = outOfBounds_3[_i];
                        callout.calloutRectangle = _alignEdgeToCoordinate(callout.calloutRectangle, boundingRectangle[RectangleEdge[direction]], direction);
                        var adjustedPercent = _recalculateMatchingPercents(callout.calloutRectangle, callout.targetEdge, targetRectangle, callout.targetEdge, directionalInfo.targetPercent);
                        callout.alignPercent = adjustedPercent;
                    }
                    return callout;
                }
                positioningFunctions._getBestRectangleFitWithinBounds = _getBestRectangleFitWithinBounds;
                function _positionBeak(beakWidth, callout, targetRectangle, border) {
                    var calloutRect = new Rectangle_1.default(0, callout.calloutRectangle.width - border * 2, 0, callout.calloutRectangle.height - border * 2);
                    var beakRectangle = new Rectangle_1.default(0, beakWidth, 0, beakWidth);
                    var recalculatedPercent = _recalculateMatchingPercents(callout.calloutRectangle, callout.calloutEdge, targetRectangle, callout.targetEdge, callout.beakPercent);
                    var estimatedTargetPoint = _getPointOnEdgeFromPercent(calloutRect, callout.calloutEdge, recalculatedPercent);
                    return _finalizeBeakPosition(beakRectangle, callout, estimatedTargetPoint, border);
                }
                positioningFunctions._positionBeak = _positionBeak;
                function _finalizeBeakPosition(beakRectangle, callout, estimatedTargetPoint, border) {
                    var beakPixelSize = _calculateActualBeakWidthInPixels(beakRectangle.width) / 2;
                    var innerRect = null;
                    var beakPoint = { x: beakRectangle.width / 2, y: beakRectangle.width / 2 };
                    if (callout.calloutEdge === RectangleEdge.bottom || callout.calloutEdge === RectangleEdge.top) {
                        innerRect = new Rectangle_1.default(beakPixelSize, callout.calloutRectangle.width - beakPixelSize - border * 2, 0, callout.calloutRectangle.height - border * 2);
                    }
                    else {
                        innerRect = new Rectangle_1.default(0, callout.calloutRectangle.width - border * 2, beakPixelSize, callout.calloutRectangle.height - beakPixelSize - border * 2);
                    }
                    var finalPoint = _getClosestPointOnEdgeToPoint(innerRect, callout.calloutEdge, estimatedTargetPoint);
                    return _movePointOnRectangleToPoint(beakRectangle, beakPoint, finalPoint);
                }
                positioningFunctions._finalizeBeakPosition = _finalizeBeakPosition;
                function _getRectangleFromIRect(rect) {
                    return new Rectangle_1.default(rect.left, rect.right, rect.top, rect.bottom);
                }
                positioningFunctions._getRectangleFromIRect = _getRectangleFromIRect;
                function _finalizeCalloutPosition(calloutRectangle, hostElement) {
                    var hostRect = _getRectangleFromHTMLElement(hostElement);
                    var topPosition = calloutRectangle.top - hostRect.top;
                    var leftPosition = calloutRectangle.left - hostRect.left;
                    return new Rectangle_1.default(leftPosition, leftPosition + calloutRectangle.width, topPosition, topPosition + calloutRectangle.height);
                }
                positioningFunctions._finalizeCalloutPosition = _finalizeCalloutPosition;
                function _recalculateMatchingPercents(recalculateRect, rectangleEdge, targetRect, targetEdge, targetPercent) {
                    var targetPoint = _getPointOnEdgeFromPercent(targetRect, targetEdge, targetPercent);
                    var adjustedPoint = _getClosestPointOnEdgeToPoint(recalculateRect, rectangleEdge, targetPoint);
                    var adjustedPercent = _getPercentOfEdgeFromPoint(recalculateRect, rectangleEdge, adjustedPoint);
                    if (adjustedPercent > 100) {
                        adjustedPercent = 100;
                    }
                    else if (adjustedPercent < 0) {
                        adjustedPercent = 0;
                    }
                    return adjustedPercent;
                }
                positioningFunctions._recalculateMatchingPercents = _recalculateMatchingPercents;
                function _canRectangleFitWithinBounds(rect, boundingRect) {
                    if (rect.width > boundingRect.width || rect.height > boundingRect.height) {
                        return false;
                    }
                    return true;
                }
                positioningFunctions._canRectangleFitWithinBounds = _canRectangleFitWithinBounds;
                function _isRectangleWithinBounds(rect, boundingRect) {
                    if (rect.top < boundingRect.top) {
                        return false;
                    }
                    if (rect.bottom > boundingRect.bottom) {
                        return false;
                    }
                    if (rect.left < boundingRect.left) {
                        return false;
                    }
                    if (rect.right > boundingRect.right) {
                        return false;
                    }
                    return true;
                }
                positioningFunctions._isRectangleWithinBounds = _isRectangleWithinBounds;
                function _getOutOfBoundsEdges(rect, boundingRect) {
                    var outOfBounds = new Array();
                    if (rect.top < boundingRect.top) {
                        outOfBounds.push(RectangleEdge.top);
                    }
                    if (rect.bottom > boundingRect.bottom) {
                        outOfBounds.push(RectangleEdge.bottom);
                    }
                    if (rect.left < boundingRect.left) {
                        outOfBounds.push(RectangleEdge.left);
                    }
                    if (rect.right > boundingRect.right) {
                        outOfBounds.push(RectangleEdge.right);
                    }
                    return outOfBounds;
                }
                positioningFunctions._getOutOfBoundsEdges = _getOutOfBoundsEdges;
                function _getPointOnEdgeFromPercent(rect, direction, percentOfRect) {
                    var startPoint;
                    var endPoint;
                    switch (direction) {
                        case RectangleEdge.top:
                            startPoint = { x: rect.left, y: rect.top };
                            endPoint = { x: rect.right, y: rect.top };
                            break;
                        case RectangleEdge.left:
                            startPoint = { x: rect.left, y: rect.top };
                            endPoint = { x: rect.left, y: rect.bottom };
                            break;
                        case RectangleEdge.right:
                            startPoint = { x: rect.right, y: rect.top };
                            endPoint = { x: rect.right, y: rect.bottom };
                            break;
                        case RectangleEdge.bottom:
                            startPoint = { x: rect.left, y: rect.bottom };
                            endPoint = { x: rect.right, y: rect.bottom };
                            break;
                        default:
                            startPoint = { x: 0, y: 0 };
                            endPoint = { x: 0, y: 0 };
                            break;
                    }
                    return _calculatePointPercentAlongLine(startPoint, endPoint, percentOfRect);
                }
                positioningFunctions._getPointOnEdgeFromPercent = _getPointOnEdgeFromPercent;
                function _getPercentOfEdgeFromPoint(rect, direction, valueOnEdge) {
                    switch (direction) {
                        case RectangleEdge.top:
                        case RectangleEdge.bottom:
                            return rect.width !== 0 ? (valueOnEdge.x - rect.left) / rect.width * 100 : 100;
                        case RectangleEdge.left:
                        case RectangleEdge.right:
                            return rect.height !== 0 ? (valueOnEdge.y - rect.top) / rect.height * 100 : 100;
                    }
                }
                positioningFunctions._getPercentOfEdgeFromPoint = _getPercentOfEdgeFromPoint;
                function _calculatePointPercentAlongLine(startPoint, endPoint, percent) {
                    var x = startPoint.x + ((endPoint.x - startPoint.x) * percent / 100);
                    var y = startPoint.y + ((endPoint.y - startPoint.y) * percent / 100);
                    return { x: x, y: y };
                }
                positioningFunctions._calculatePointPercentAlongLine = _calculatePointPercentAlongLine;
                function _moveTopLeftOfRectangleToPoint(rect, destination) {
                    return new Rectangle_1.default(destination.x, destination.x + rect.width, destination.y, destination.y + rect.height);
                }
                positioningFunctions._moveTopLeftOfRectangleToPoint = _moveTopLeftOfRectangleToPoint;
                function _alignEdgeToCoordinate(rect, coordinate, direction) {
                    switch (direction) {
                        case RectangleEdge.top:
                            return _moveTopLeftOfRectangleToPoint(rect, { x: rect.left, y: coordinate });
                        case RectangleEdge.bottom:
                            return _moveTopLeftOfRectangleToPoint(rect, { x: rect.left, y: coordinate - rect.height });
                        case RectangleEdge.left:
                            return _moveTopLeftOfRectangleToPoint(rect, { x: coordinate, y: rect.top });
                        case RectangleEdge.right:
                            return _moveTopLeftOfRectangleToPoint(rect, { x: coordinate - rect.width, y: rect.top });
                    }
                    return new Rectangle_1.default();
                }
                positioningFunctions._alignEdgeToCoordinate = _alignEdgeToCoordinate;
                function _movePointOnRectangleToPoint(rect, rectanglePoint, targetPoint) {
                    var leftCornerXDifference = rectanglePoint.x - rect.left;
                    var leftCornerYDifference = rectanglePoint.y - rect.top;
                    return _moveTopLeftOfRectangleToPoint(rect, { x: targetPoint.x - leftCornerXDifference, y: targetPoint.y - leftCornerYDifference });
                }
                positioningFunctions._movePointOnRectangleToPoint = _movePointOnRectangleToPoint;
                function _moveRectangleInDirection(rect, moveDistance, direction) {
                    var xModifier = 0;
                    var yModifier = 0;
                    switch (direction) {
                        case RectangleEdge.top:
                            yModifier = moveDistance * -1;
                            break;
                        case RectangleEdge.left:
                            xModifier = moveDistance * -1;
                            break;
                        case RectangleEdge.right:
                            xModifier = moveDistance;
                            break;
                        case RectangleEdge.bottom:
                            yModifier = moveDistance;
                            break;
                    }
                    return _moveTopLeftOfRectangleToPoint(rect, { x: rect.left + xModifier, y: rect.top + yModifier });
                }
                positioningFunctions._moveRectangleInDirection = _moveRectangleInDirection;
                function _moveRectangleToAnchorRectangle(rect, rectSide, rectPercent, anchorRect, anchorSide, anchorPercent, gap) {
                    if (gap === void 0) { gap = 0; }
                    var rectTargetPoint = _getPointOnEdgeFromPercent(rect, rectSide, rectPercent);
                    var anchorTargetPoint = _getPointOnEdgeFromPercent(anchorRect, anchorSide, anchorPercent);
                    var positionedRect = _movePointOnRectangleToPoint(rect, rectTargetPoint, anchorTargetPoint);
                    return _moveRectangleInDirection(positionedRect, gap, anchorSide);
                }
                positioningFunctions._moveRectangleToAnchorRectangle = _moveRectangleToAnchorRectangle;
                function _getClosestPointOnEdgeToPoint(rect, edge, point) {
                    switch (edge) {
                        case RectangleEdge.top:
                        case RectangleEdge.bottom:
                            var x = void 0;
                            if (point.x > rect.right) {
                                x = rect.right;
                            }
                            else if (point.x < rect.left) {
                                x = rect.left;
                            }
                            else {
                                x = point.x;
                            }
                            return { x: x, y: rect[RectangleEdge[edge]] };
                        case RectangleEdge.left:
                        case RectangleEdge.right:
                            var y = void 0;
                            if (point.y > rect.bottom) {
                                y = rect.bottom;
                            }
                            else if (point.y < rect.top) {
                                y = rect.top;
                            }
                            else {
                                y = point.y;
                            }
                            return { x: rect[RectangleEdge[edge]], y: y };
                    }
                }
                positioningFunctions._getClosestPointOnEdgeToPoint = _getClosestPointOnEdgeToPoint;
                function _calculateActualBeakWidthInPixels(beakWidth) {
                    return Math.sqrt(beakWidth * beakWidth * 2);
                }
                positioningFunctions._calculateActualBeakWidthInPixels = _calculateActualBeakWidthInPixels;
                function _getBorderSize(element) {
                    var styles = getComputedStyle(element, null);
                    var topBorder = parseFloat(styles.borderTopWidth);
                    var bottomBorder = parseFloat(styles.borderBottomWidth);
                    var leftBorder = parseFloat(styles.borderLeftWidth);
                    var rightBorder = parseFloat(styles.borderRightWidth);
                    if (isNaN(topBorder) || isNaN(bottomBorder) || isNaN(leftBorder) || isNaN(rightBorder)) {
                        return 0;
                    }
                    if (topBorder === bottomBorder && bottomBorder === leftBorder && leftBorder === rightBorder) {
                        return topBorder;
                    }
                    return 0;
                }
                positioningFunctions._getBorderSize = _getBorderSize;
                function _getPositionData(direction, target, boundingRect, coverTarget) {
                    var directionalInfo = coverTarget ? CoverDictionary[direction] : DirectionalDictionary[direction];
                    if (directionalInfo.isAuto) {
                        var center = _getPointOnEdgeFromPercent(target, directionalInfo.targetDirection, 50);
                        if (center.x <= boundingRect.width / 2) {
                            directionalInfo.calloutPercent = 0;
                            directionalInfo.targetPercent = 0;
                        }
                        else {
                            directionalInfo.calloutPercent = 100;
                            directionalInfo.targetPercent = 100;
                        }
                    }
                    return directionalInfo;
                }
                positioningFunctions._getPositionData = _getPositionData;
                function _flipRectangleToFit(callout, targetRect, targetPercent, boundingRect, gap) {
                    var directions = [RectangleEdge.left, RectangleEdge.right, RectangleEdge.top, RectangleEdge.bottom];
                    var currentEdge = callout.targetEdge;
                    var positionedCallout = object_2.assign({}, callout);
                    for (var i = 0; i < 4; i++) {
                        var outOfBounds = _getOutOfBoundsEdges(positionedCallout.calloutRectangle, boundingRect);
                        var index = outOfBounds.indexOf(currentEdge);
                        var oppositeEdge = OppositeEdgeDictionary[currentEdge];
                        if (index > -1) {
                            directions.splice(directions.indexOf(currentEdge), 1);
                            currentEdge = directions.indexOf(oppositeEdge) > -1 ? oppositeEdge : directions.slice(-1)[0];
                            positionedCallout.calloutEdge = OppositeEdgeDictionary[currentEdge];
                            positionedCallout.targetEdge = currentEdge;
                            positionedCallout.calloutRectangle = _moveRectangleToAnchorRectangle(positionedCallout.calloutRectangle, positionedCallout.calloutEdge, positionedCallout.alignPercent, targetRect, positionedCallout.targetEdge, targetPercent, gap);
                        }
                        else {
                            return positionedCallout;
                        }
                    }
                    return callout;
                }
                positioningFunctions._flipRectangleToFit = _flipRectangleToFit;
            })(positioningFunctions = positioningFunctions || (positioningFunctions = {}));
            exports_37("positioningFunctions", positioningFunctions);
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/positioning.test", ["utilities/Rectangle", "utilities/positioning", "common/DirectionalHint", "utilities/Rectangle.test"], function(exports_38, context_38) {
    "use strict";
    var __moduleName = context_38 && context_38.id;
    var Rectangle_2, positioning_1, DirectionalHint_2, Rectangle_test_1;
    var assert;
    function stringifyResults(expected, actual) {
        return 'expected was: ' + JSON.stringify(expected) + ' actual was: ' + JSON.stringify(actual);
    }
    function positionCalloutTest(testValues, alignment, validate) {
        var callout = testValues.callout, target = testValues.target, bounds = testValues.bounds, beakWidth = testValues.beakWidth;
        var gap = positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(beakWidth) / 2;
        var result = positioning_1.positioningFunctions._positionCalloutWithinBounds(callout, target, bounds, positioning_1.positioningFunctions._getPositionData(alignment, target, bounds), gap);
        var beak = positioning_1.positioningFunctions._positionBeak(beakWidth, result, target, 0);
        assert(Rectangle_test_1.areRectanglesEqual(result.calloutRectangle, validate.callout), 'Callout not alligned with target ' + stringifyResults(validate.callout, result.calloutRectangle));
        assert(Rectangle_test_1.areRectanglesEqual(beak, validate.beak), 'Beak is improperly positioned. ' + stringifyResults(validate.beak, beak));
    }
    function validateNoBeakTest(testValues, alignment, validate) {
        var callout = testValues.callout, target = testValues.target, bounds = testValues.bounds, beakWidth = testValues.beakWidth;
        var result = positioning_1.positioningFunctions._positionCalloutWithinBounds(callout, target, bounds, positioning_1.positioningFunctions._getPositionData(alignment, target, bounds), beakWidth);
        assert(Rectangle_test_1.areRectanglesEqual(result.calloutRectangle, validate.callout), 'No Beak: Callout not alligned with target ' + stringifyResults(validate.callout, result.calloutRectangle));
    }
    return {
        setters:[
            function (Rectangle_2_1) {
                Rectangle_2 = Rectangle_2_1;
            },
            function (positioning_1_1) {
                positioning_1 = positioning_1_1;
            },
            function (DirectionalHint_2_1) {
                DirectionalHint_2 = DirectionalHint_2_1;
            },
            function (Rectangle_test_1_1) {
                Rectangle_test_1 = Rectangle_test_1_1;
            }],
        execute: function() {
            assert = chai.assert;
            describe('Callout Positioning', function () {
                it('Gets correct percent along line', function () {
                    var result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 100, y: 0 }, 50);
                    assert(result.x === 50 && result.y === 0, 'point is not 50% from edge ' + stringifyResults(50, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 100, y: 0 }, 75);
                    assert(result.x === 75 && result.y === 0, 'point is not 75% from edge ' + stringifyResults(75, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 0, y: 100 }, 99);
                    assert(result.x === 0 && result.y === 99, 'point is not 99% from edge ' + stringifyResults(99, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 3, y: 0 }, 50);
                    assert(result.x === 1.5 && result.y === 0, 'point is not 50% from edge ' + stringifyResults(1.5, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 3, y: 0 }, 75);
                    assert(result.x === 2.25 && result.y === 0, 'point is not 75% from edge ' + stringifyResults(2.25, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 4, y: 0 }, 50);
                    assert(result.x === 2 && result.y === 0, 'point is not 50% from edge ' + stringifyResults(2, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 4, y: 0 }, 75);
                    assert(result.x === 3 && result.y === 0, 'point is not 75% from edge ' + stringifyResults(3, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 4, y: 0 }, 60);
                    assert(result.x === 2.4 && result.y === 0, 'point is not 60% from edge ' + stringifyResults(2.4, result.x));
                    result = positioning_1.positioningFunctions._calculatePointPercentAlongLine({ x: 0, y: 0 }, { x: 5, y: 0 }, 99);
                    assert(result.x === 4.95 && result.y === 0, 'point is not 99% from edge ' + stringifyResults(4.95, result.x));
                });
                it('Correctly recalculates percents', function () {
                    var targetRectangle = new Rectangle_2.default(200, 300, 200, 300);
                    var result = positioning_1.positioningFunctions._recalculateMatchingPercents(new Rectangle_2.default(0, 100, 300, 400), positioning_1.RectangleEdge.top, targetRectangle, positioning_1.RectangleEdge.bottom, 50);
                    assert(result === 100, stringifyResults(100, result));
                    result = positioning_1.positioningFunctions._recalculateMatchingPercents(new Rectangle_2.default(200, 300, 300, 400), positioning_1.RectangleEdge.top, targetRectangle, positioning_1.RectangleEdge.bottom, 50);
                    assert(result === 50, stringifyResults(50, result));
                    result = positioning_1.positioningFunctions._recalculateMatchingPercents(new Rectangle_2.default(200, 250, 300, 400), positioning_1.RectangleEdge.top, targetRectangle, positioning_1.RectangleEdge.bottom, 25);
                    assert(result === 50, stringifyResults(50, result));
                    result = positioning_1.positioningFunctions._recalculateMatchingPercents(new Rectangle_2.default(600, 900, 300, 400), positioning_1.RectangleEdge.top, targetRectangle, positioning_1.RectangleEdge.bottom, 50);
                    assert(result === 0, stringifyResults(0, result));
                });
                it('Correctly positions the callout without beak', function () {
                    var noBeakTestCase = {
                        callout: new Rectangle_2.default(0, 300, 0, 300),
                        target: new Rectangle_2.default(400, 800, 400, 800),
                        bounds: new Rectangle_2.default(0, 1600, 0, 1600),
                        beakWidth: 0,
                    };
                    var validateNoBeakBottomLeft = {
                        callout: new Rectangle_2.default(400, 700, 800, 1100),
                        beak: null
                    };
                    var validateNoBeakLeft = {
                        callout: new Rectangle_2.default(100, 400, 400, 700),
                        beak: null
                    };
                    var validateNoBeakTop = {
                        callout: new Rectangle_2.default(400, 700, 100, 400),
                        beak: null
                    };
                    validateNoBeakTest(noBeakTestCase, DirectionalHint_2.DirectionalHint.bottomLeftEdge, validateNoBeakBottomLeft);
                    validateNoBeakTest(noBeakTestCase, DirectionalHint_2.DirectionalHint.leftTopEdge, validateNoBeakLeft);
                    validateNoBeakTest(noBeakTestCase, DirectionalHint_2.DirectionalHint.topLeftEdge, validateNoBeakTop);
                });
                it('Correctly positions the callout with the beak', function () {
                    var basicTestCase = {
                        callout: new Rectangle_2.default(0, 300, 0, 300),
                        target: new Rectangle_2.default(400, 800, 400, 800),
                        bounds: new Rectangle_2.default(0, 1600, 0, 1600),
                        beakWidth: 16,
                    };
                    var validateBottomLeft = {
                        callout: new Rectangle_2.default(400, 700, 800 + positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(8), 1100 + positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(8)),
                        beak: new Rectangle_2.default(192, 208, -8, 8)
                    };
                    var validateBottomCenter = {
                        callout: new Rectangle_2.default(450, 750, 800 + positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(8), 1100 + positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(8)),
                        beak: new Rectangle_2.default(142, 158, -8, 8)
                    };
                    var validateBottomRight = {
                        callout: new Rectangle_2.default(500, 800, 800 + positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(8), 1100 + positioning_1.positioningFunctions._calculateActualBeakWidthInPixels(8)),
                        beak: new Rectangle_2.default(92, 108, -8, 8)
                    };
                    positionCalloutTest(basicTestCase, DirectionalHint_2.DirectionalHint.bottomLeftEdge, validateBottomLeft);
                    positionCalloutTest(basicTestCase, DirectionalHint_2.DirectionalHint.bottomCenter, validateBottomCenter);
                    positionCalloutTest(basicTestCase, DirectionalHint_2.DirectionalHint.bottomRightEdge, validateBottomRight);
                });
            });
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/properties", ["utilities/object"], function(exports_39, context_39) {
    "use strict";
    var __moduleName = context_39 && context_39.id;
    var object_3;
    var baseElementEvents, baseElementProperties, htmlElementProperties, anchorProperties, buttonProperties, divProperties, inputProperties, textAreaProperties, imageProperties;
    function getNativeProps(props, allowedPropNames, excludedPropNames) {
        return object_3.filteredAssign(function (propName) {
            return ((!excludedPropNames || excludedPropNames.indexOf(propName) < 0) && ((propName.indexOf('data-') === 0) ||
                (propName.indexOf('aria-') === 0) ||
                (allowedPropNames.indexOf(propName) >= 0)));
        }, {}, props);
    }
    exports_39("getNativeProps", getNativeProps);
    return {
        setters:[
            function (object_3_1) {
                object_3 = object_3_1;
            }],
        execute: function() {
            exports_39("baseElementEvents", baseElementEvents = [
                'onCopy',
                'onCut',
                'onPaste',
                'onCompositionEnd',
                'onCompositionStart',
                'onCompositionUpdate',
                'onFocus',
                'onFocusCapture',
                'onBlur',
                'onBlurCapture',
                'onChange',
                'onInput',
                'onSubmit',
                'onLoad',
                'onError',
                'onKeyDown',
                'onKeyDownCapture',
                'onKeyPress',
                'onKeyUp',
                'onAbort',
                'onCanPlay',
                'onCanPlayThrough',
                'onDurationChange',
                'onEmptied',
                'onEncrypted',
                'onEnded',
                'onLoadedData',
                'onLoadedMetadata',
                'onLoadStart',
                'onPause',
                'onPlay',
                'onPlaying',
                'onProgress',
                'onRateChange',
                'onSeeked',
                'onSeeking',
                'onStalled',
                'onSuspend',
                'onTimeUpdate',
                'onVolumeChange',
                'onWaiting',
                'onClick',
                'onClickCapture',
                'onContextMenu',
                'onDoubleClick',
                'onDrag',
                'onDragEnd',
                'onDragEnter',
                'onDragExit',
                'onDragLeave',
                'onDragOver',
                'onDragStart',
                'onDrop',
                'onMouseDown',
                'onMouseDownCapture',
                'onMouseEnter',
                'onMouseLeave',
                'onMouseMove',
                'onMouseOut',
                'onMouseOver',
                'onMouseUp',
                'onMouseUpCapture',
                'onSelect',
                'onTouchCancel',
                'onTouchEnd',
                'onTouchMove',
                'onTouchStart',
                'onScroll',
                'onWheel'
            ]);
            exports_39("baseElementProperties", baseElementProperties = [
                'defaultChecked',
                'defaultValue',
                'accept',
                'acceptCharset',
                'accessKey',
                'action',
                'allowFullScreen',
                'allowTransparency',
                'alt',
                'async',
                'autoComplete',
                'autoFocus',
                'autoPlay',
                'capture',
                'cellPadding',
                'cellSpacing',
                'charSet',
                'challenge',
                'checked',
                'children',
                'classID',
                'className',
                'cols',
                'colSpan',
                'content',
                'contentEditable',
                'contextMenu',
                'controls',
                'coords',
                'crossOrigin',
                'data',
                'dateTime',
                'default',
                'defer',
                'dir',
                'download',
                'draggable',
                'encType',
                'form',
                'formAction',
                'formEncType',
                'formMethod',
                'formNoValidate',
                'formTarget',
                'frameBorder',
                'headers',
                'height',
                'hidden',
                'high',
                'hrefLang',
                'htmlFor',
                'httpEquiv',
                'icon',
                'id',
                'inputMode',
                'integrity',
                'is',
                'keyParams',
                'keyType',
                'kind',
                'label',
                'lang',
                'list',
                'loop',
                'low',
                'manifest',
                'marginHeight',
                'marginWidth',
                'max',
                'maxLength',
                'media',
                'mediaGroup',
                'method',
                'min',
                'minLength',
                'multiple',
                'muted',
                'name',
                'noValidate',
                'open',
                'optimum',
                'pattern',
                'placeholder',
                'poster',
                'preload',
                'radioGroup',
                'readOnly',
                'rel',
                'required',
                'role',
                'rows',
                'rowSpan',
                'sandbox',
                'scope',
                'scoped',
                'scrolling',
                'seamless',
                'selected',
                'shape',
                'size',
                'sizes',
                'span',
                'spellCheck',
                'src',
                'srcDoc',
                'srcLang',
                'srcSet',
                'start',
                'step',
                'style',
                'summary',
                'tabIndex',
                'title',
                'type',
                'useMap',
                'value',
                'width',
                'wmode',
                'wrap'
            ]);
            exports_39("htmlElementProperties", htmlElementProperties = baseElementProperties.concat(baseElementEvents));
            exports_39("anchorProperties", anchorProperties = htmlElementProperties.concat([
                'href',
                'target'
            ]));
            exports_39("buttonProperties", buttonProperties = htmlElementProperties.concat([
                'disabled'
            ]));
            exports_39("divProperties", divProperties = htmlElementProperties.concat(['align', 'noWrap']));
            exports_39("inputProperties", inputProperties = buttonProperties);
            exports_39("textAreaProperties", textAreaProperties = buttonProperties);
            exports_39("imageProperties", imageProperties = divProperties);
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/properties.test", ["utilities/properties"], function(exports_40, context_40) {
    "use strict";
    var __moduleName = context_40 && context_40.id;
    var properties_1;
    var expect;
    return {
        setters:[
            function (properties_1_1) {
                properties_1 = properties_1_1;
            }],
        execute: function() {
            expect = chai.expect;
            describe('getNativeProps', function () {
                it('can pass through data tags', function () {
                    var result = properties_1.getNativeProps({
                        'data-automation-id': 1
                    }, properties_1.divProperties);
                    expect(result['data-automation-id']).equals(1);
                });
                it('can pass through aria tags', function () {
                    var result = properties_1.getNativeProps({
                        'aria-label': 1
                    }, properties_1.divProperties);
                    expect(result['aria-label']).equals(1);
                });
                it('can pass through basic div properties and events', function () {
                    var result = properties_1.getNativeProps({
                        className: 'foo',
                        onClick: function () { },
                        onClickCapture: function () { }
                    }, properties_1.divProperties);
                    expect(result.className).equals('foo');
                    expect(result.onClick).is.instanceof(Function, 'onClick not function');
                    expect(result['onClickCapture']).is.instanceof(Function, 'onClickCapture not function');
                });
                it('can remove unexpected properties', function () {
                    var result = properties_1.getNativeProps({
                        'foobar': 1,
                        className: 'hi'
                    }, properties_1.divProperties);
                    expect(result.className).equals('hi');
                    expect(result['foobar']).equals(undefined);
                });
                it('can exclude properties', function () {
                    var result = properties_1.getNativeProps({ a: 1, b: 2 }, ['a', 'b'], ['b']);
                    expect(result.a).to.exist;
                    expect(result.b).to.not.exist;
                });
            });
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/resources", [], function(exports_41, context_41) {
    "use strict";
    var __moduleName = context_41 && context_41.id;
    var _baseUrl;
    function getResourceUrl(url) {
        return _baseUrl + url;
    }
    exports_41("getResourceUrl", getResourceUrl);
    function setBaseUrl(baseUrl) {
        _baseUrl = baseUrl;
    }
    exports_41("setBaseUrl", setBaseUrl);
    function getLanguage() {
        return 'en-us';
    }
    exports_41("getLanguage", getLanguage);
    return {
        setters:[],
        execute: function() {
            _baseUrl = '';
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/router/index", ['./Route', './Router'], function(exports_42, context_42) {
    "use strict";
    var __moduleName = context_42 && context_42.id;
    return {
        setters:[
            function (Route_1_1) {
                exports_42({
                    "Route": Route_1_1["Route"]
                });
            },
            function (Router_1_1) {
                exports_42({
                    "Router": Router_1_1["Router"]
                });
            }],
        execute: function() {
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/rtl", ["utilities/KeyCodes", "utilities/dom"], function(exports_43, context_43) {
    "use strict";
    var __moduleName = context_43 && context_43.id;
    var KeyCodes_1, dom_4;
    var _isRTL;
    function getRTL() {
        if (_isRTL === undefined) {
            var doc = dom_4.getDocument();
            if (doc) {
                _isRTL = document.documentElement.getAttribute('dir') === 'rtl';
            }
            else {
                throw new Error('getRTL was called in a server environment without setRTL being called first. ' +
                    'Call setRTL to set the correct direction first.');
            }
        }
        return _isRTL;
    }
    exports_43("getRTL", getRTL);
    function setRTL(isRTL) {
        var doc = dom_4.getDocument();
        if (doc) {
            doc.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
        }
        _isRTL = isRTL;
    }
    exports_43("setRTL", setRTL);
    function getRTLSafeKeyCode(key) {
        if (getRTL()) {
            if (key === KeyCodes_1.KeyCodes.left) {
                key = KeyCodes_1.KeyCodes.right;
            }
            else if (key === KeyCodes_1.KeyCodes.right) {
                key = KeyCodes_1.KeyCodes.left;
            }
        }
        return key;
    }
    exports_43("getRTLSafeKeyCode", getRTLSafeKeyCode);
    return {
        setters:[
            function (KeyCodes_1_1) {
                KeyCodes_1 = KeyCodes_1_1;
            },
            function (dom_4_1) {
                dom_4 = dom_4_1;
            }],
        execute: function() {
            _isRTL = false;
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/rtl.test", ["utilities/rtl", "utilities/dom"], function(exports_44, context_44) {
    "use strict";
    var __moduleName = context_44 && context_44.id;
    var rtl_1, dom_5;
    var expect;
    return {
        setters:[
            function (rtl_1_1) {
                rtl_1 = rtl_1_1;
            },
            function (dom_5_1) {
                dom_5 = dom_5_1;
            }],
        execute: function() {
            expect = chai.expect;
            describe('rtl', function () {
                it('can set and get the rtl setting on the server', function () {
                    dom_5.setSSR(true);
                    rtl_1.setRTL(true);
                    expect(rtl_1.getRTL()).is.true;
                    rtl_1.setRTL(false);
                    expect(rtl_1.getRTL()).is.false;
                    dom_5.setSSR(false);
                });
                it('can throw when setting a value on the server without setRTL called', function () {
                    dom_5.setSSR(true);
                    rtl_1.setRTL(undefined);
                    expect(rtl_1.getRTL).throws();
                    dom_5.setSSR(false);
                });
            });
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/selection/interfaces", [], function(exports_45, context_45) {
    "use strict";
    var __moduleName = context_45 && context_45.id;
    var SELECTION_CHANGE, SelectionMode, SelectionDirection;
    return {
        setters:[],
        execute: function() {
            exports_45("SELECTION_CHANGE", SELECTION_CHANGE = 'change');
            (function (SelectionMode) {
                SelectionMode[SelectionMode["none"] = 0] = "none";
                SelectionMode[SelectionMode["single"] = 1] = "single";
                SelectionMode[SelectionMode["multiple"] = 2] = "multiple";
            })(SelectionMode || (SelectionMode = {}));
            exports_45("SelectionMode", SelectionMode);
            (function (SelectionDirection) {
                SelectionDirection[SelectionDirection["horizontal"] = 0] = "horizontal";
                SelectionDirection[SelectionDirection["vertical"] = 1] = "vertical";
            })(SelectionDirection || (SelectionDirection = {}));
            exports_45("SelectionDirection", SelectionDirection);
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/selection/Selection", ["utilities/selection/interfaces", "utilities/eventGroup/EventGroup"], function(exports_46, context_46) {
    "use strict";
    var __moduleName = context_46 && context_46.id;
    var interfaces_1, EventGroup_4;
    var Selection;
    return {
        setters:[
            function (interfaces_1_1) {
                interfaces_1 = interfaces_1_1;
            },
            function (EventGroup_4_1) {
                EventGroup_4 = EventGroup_4_1;
            }],
        execute: function() {
            Selection = (function () {
                function Selection(options) {
                    if (options === void 0) { options = {}; }
                    var onSelectionChanged = options.onSelectionChanged, getKey = options.getKey, _a = options.canSelectItem, canSelectItem = _a === void 0 ? function (item) { return true; } : _a;
                    this.getKey = getKey || (function (item, index) { return (item ? item.key : String(index)); });
                    this._changeEventSuppressionCount = 0;
                    this._exemptedCount = 0;
                    this._anchoredIndex = 0;
                    this._unselectableCount = 0;
                    this.setItems([], true);
                    this._onSelectionChanged = onSelectionChanged;
                    this.canSelectItem = canSelectItem;
                }
                Selection.prototype.setChangeEvents = function (isEnabled, suppressChange) {
                    this._changeEventSuppressionCount += isEnabled ? -1 : 1;
                    if (this._changeEventSuppressionCount === 0 && this._hasChanged) {
                        this._hasChanged = false;
                        if (!suppressChange) {
                            this._change();
                        }
                    }
                };
                Selection.prototype.setItems = function (items, shouldClear) {
                    if (shouldClear === void 0) { shouldClear = true; }
                    var newKeyToIndexMap = {};
                    var newUnselectableIndices = {};
                    var hasSelectionChanged = false;
                    this.setChangeEvents(false);
                    this._unselectableCount = 0;
                    for (var i = 0; i < items.length; i++) {
                        var item = items[i];
                        if (item) {
                            newKeyToIndexMap[this.getKey(item, i)] = i;
                        }
                        newUnselectableIndices[i] = item && !this.canSelectItem(item);
                        if (newUnselectableIndices[i]) {
                            this._unselectableCount++;
                        }
                    }
                    if (shouldClear) {
                        this.setAllSelected(false);
                    }
                    var newExemptedIndicies = {};
                    for (var indexProperty in this._exemptedIndices) {
                        if (this._exemptedIndices.hasOwnProperty(indexProperty)) {
                            var index = Number(indexProperty);
                            var item = this._items[index];
                            var exemptKey = item ? this.getKey(item, Number(index)) : undefined;
                            var newIndex = exemptKey ? newKeyToIndexMap[exemptKey] : index;
                            if (newIndex === undefined) {
                                this.setAllSelected(false);
                                break;
                            }
                            else {
                                newExemptedIndicies[newIndex] = true;
                                hasSelectionChanged = hasSelectionChanged || (newIndex !== index);
                            }
                        }
                    }
                    this._exemptedIndices = newExemptedIndicies;
                    this._keyToIndexMap = newKeyToIndexMap;
                    this._unselectableIndices = newUnselectableIndices;
                    this._items = items || [];
                    if (hasSelectionChanged) {
                        this._change();
                    }
                    this.setChangeEvents(true);
                };
                Selection.prototype.getItems = function () {
                    return this._items;
                };
                Selection.prototype.getSelection = function () {
                    if (!this._selectedItems) {
                        this._selectedItems = [];
                        for (var i = 0; i < this._items.length; i++) {
                            if (this.isIndexSelected(i)) {
                                this._selectedItems.push(this._items[i]);
                            }
                        }
                    }
                    return this._selectedItems;
                };
                Selection.prototype.getSelectedCount = function () {
                    return this._isAllSelected ? (this._items.length - this._exemptedCount - this._unselectableCount) : (this._exemptedCount);
                };
                Selection.prototype.isRangeSelected = function (fromIndex, count) {
                    var endIndex = fromIndex + count;
                    for (var i = fromIndex; i < endIndex; i++) {
                        if (!this.isIndexSelected(i)) {
                            return false;
                        }
                    }
                    return true;
                };
                Selection.prototype.isAllSelected = function () {
                    var selectableCount = this._items.length - this._unselectableCount;
                    return ((this.count > 0) &&
                        (this._isAllSelected && this._exemptedCount === 0) ||
                        (!this._isAllSelected && (this._exemptedCount === selectableCount) && selectableCount > 0));
                };
                Selection.prototype.isKeySelected = function (key) {
                    var index = this._keyToIndexMap[key];
                    return this.isIndexSelected(index);
                };
                Selection.prototype.isIndexSelected = function (index) {
                    return !!((this.count > 0) &&
                        (this._isAllSelected && !this._exemptedIndices[index] && !this._unselectableIndices[index]) ||
                        (!this._isAllSelected && this._exemptedIndices[index]));
                };
                Selection.prototype.setAllSelected = function (isAllSelected) {
                    var selectableCount = this._items ? (this._items.length - this._unselectableCount) : 0;
                    if (selectableCount > 0 && (this._exemptedCount > 0 || isAllSelected !== this._isAllSelected)) {
                        this._exemptedIndices = {};
                        this._exemptedCount = 0;
                        this._isAllSelected = isAllSelected;
                        this._updateCount();
                    }
                };
                Selection.prototype.setKeySelected = function (key, isSelected, shouldAnchor) {
                    var index = this._keyToIndexMap[key];
                    if (index >= 0) {
                        this.setIndexSelected(index, isSelected, shouldAnchor);
                    }
                };
                Selection.prototype.setIndexSelected = function (index, isSelected, shouldAnchor) {
                    index = Math.min(Math.max(0, index), this._items.length - 1);
                    if (index < 0 || index >= this._items.length) {
                        return;
                    }
                    var isExempt = this._exemptedIndices[index];
                    var hasChanged = false;
                    var canSelect = !this._unselectableIndices[index];
                    if (canSelect) {
                        if (isExempt && ((isSelected && this._isAllSelected) ||
                            (!isSelected && !this._isAllSelected))) {
                            hasChanged = true;
                            delete this._exemptedIndices[index];
                            this._exemptedCount--;
                        }
                        if (!isExempt && ((isSelected && !this._isAllSelected) ||
                            (!isSelected && this._isAllSelected))) {
                            hasChanged = true;
                            this._exemptedIndices[index] = true;
                            this._exemptedCount++;
                        }
                        if (shouldAnchor) {
                            this._anchoredIndex = index;
                        }
                    }
                    if (hasChanged) {
                        this._updateCount();
                    }
                };
                Selection.prototype.selectToKey = function (key, clearSelection) {
                    this.selectToIndex(this._keyToIndexMap[key], clearSelection);
                };
                Selection.prototype.selectToIndex = function (index, clearSelection) {
                    var anchorIndex = this._anchoredIndex || 0;
                    var startIndex = Math.min(index, anchorIndex);
                    var endIndex = Math.max(index, anchorIndex);
                    this.setChangeEvents(false);
                    if (clearSelection) {
                        this.setAllSelected(false);
                    }
                    for (; startIndex <= endIndex; startIndex++) {
                        this.setIndexSelected(startIndex, true, false);
                    }
                    this.setChangeEvents(true);
                };
                Selection.prototype.toggleAllSelected = function () {
                    this.setAllSelected(!this.isAllSelected());
                };
                Selection.prototype.toggleKeySelected = function (key) {
                    this.setKeySelected(key, !this.isKeySelected(key), true);
                };
                Selection.prototype.toggleIndexSelected = function (index) {
                    this.setIndexSelected(index, !this.isIndexSelected(index), true);
                };
                Selection.prototype.toggleRangeSelected = function (fromIndex, count) {
                    var isRangeSelected = this.isRangeSelected(fromIndex, count);
                    var endIndex = fromIndex + count;
                    this.setChangeEvents(false);
                    for (var i = fromIndex; i < endIndex; i++) {
                        this.setIndexSelected(i, !isRangeSelected, false);
                    }
                    this.setChangeEvents(true);
                };
                Selection.prototype._updateCount = function () {
                    this.count = this.getSelectedCount();
                    this._change();
                };
                Selection.prototype._change = function () {
                    if (this._changeEventSuppressionCount === 0) {
                        this._selectedItems = null;
                        EventGroup_4.EventGroup.raise(this, interfaces_1.SELECTION_CHANGE);
                        if (this._onSelectionChanged) {
                            this._onSelectionChanged();
                        }
                    }
                    else {
                        this._hasChanged = true;
                    }
                };
                return Selection;
            }());
            exports_46("Selection", Selection);
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/selection/SelectionLayout", ["utilities/selection/interfaces"], function(exports_47, context_47) {
    "use strict";
    var __moduleName = context_47 && context_47.id;
    var interfaces_2;
    var SelectionLayout;
    return {
        setters:[
            function (interfaces_2_1) {
                interfaces_2 = interfaces_2_1;
            }],
        execute: function() {
            SelectionLayout = (function () {
                function SelectionLayout(direction) {
                    this._direction = direction;
                }
                SelectionLayout.prototype.getItemIndexAbove = function (focusIndex, items) {
                    return (this._direction === interfaces_2.SelectionDirection.vertical) ? Math.max(0, focusIndex - 1) : focusIndex;
                };
                SelectionLayout.prototype.getItemIndexBelow = function (focusIndex, items) {
                    return (this._direction === interfaces_2.SelectionDirection.vertical) ? Math.min(items.length - 1, focusIndex + 1) : focusIndex;
                };
                SelectionLayout.prototype.getItemIndexLeft = function (focusIndex, items) {
                    return (this._direction === interfaces_2.SelectionDirection.vertical) ? focusIndex : Math.max(0, focusIndex - 1);
                };
                SelectionLayout.prototype.getItemIndexRight = function (focusIndex, items) {
                    return (this._direction === interfaces_2.SelectionDirection.vertical) ? focusIndex : Math.min(items.length - 1, focusIndex + 1);
                };
                return SelectionLayout;
            }());
            exports_47("SelectionLayout", SelectionLayout);
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/selection/index", ["utilities/selection/interfaces", "utilities/selection/Selection", "utilities/selection/SelectionLayout", './SelectionZone'], function(exports_48, context_48) {
    "use strict";
    var __moduleName = context_48 && context_48.id;
    function exportStar_2(m) {
        var exports = {};
        for(var n in m) {
            if (n !== "default") exports[n] = m[n];
        }
        exports_48(exports);
    }
    return {
        setters:[
            function (interfaces_3_1) {
                exportStar_2(interfaces_3_1);
            },
            function (Selection_1_1) {
                exportStar_2(Selection_1_1);
            },
            function (SelectionLayout_1_1) {
                exportStar_2(SelectionLayout_1_1);
            },
            function (SelectionZone_1_1) {
                exportStar_2(SelectionZone_1_1);
            }],
        execute: function() {
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/selection/Selection.test", ["utilities/selection/index"], function(exports_49, context_49) {
    "use strict";
    var __moduleName = context_49 && context_49.id;
    var index_1;
    var expect, setA, setB;
    return {
        setters:[
            function (index_1_1) {
                index_1 = index_1_1;
            }],
        execute: function() {
            expect = chai.expect;
            setA = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
            setB = [{ key: 'a' }, { key: 'd' }, { key: 'b' }];
            describe('Selection', function () {
                it('fires change events only when selection changes occur', function () {
                    var changeCount = 0;
                    var selection = new index_1.Selection({ onSelectionChanged: function () { return changeCount++; } });
                    selection.setItems(setA, false);
                    expect(changeCount).equals(0, 'after setting set a');
                    selection.setKeySelected('a', true, true);
                    selection.setKeySelected('a', true, true);
                    selection.setIndexSelected(0, true, true);
                    expect(changeCount).equals(1, 'after selecting item a');
                    selection.setItems(setB, false);
                    expect(changeCount).equals(1, 'after switching to set b');
                    selection.setKeySelected('b', true, true);
                    expect(changeCount).equals(2, 'after selecting b');
                    selection.setItems(setA, false);
                    expect(changeCount).equals(3, 'after changing back to set a');
                    selection.setItems(setB, true);
                    expect(changeCount).equals(4, 'after switching to set b and clearing');
                    selection.setKeySelected('d', true, true);
                    selection.setItems(setA, false);
                    expect(changeCount).equals(6, 'after selecting c and switching to set a');
                    selection.setAllSelected(true);
                    selection.setAllSelected(true);
                    selection.setAllSelected(false);
                    selection.setAllSelected(false);
                    expect(changeCount).equals(8, 'after selecting all 2 times and clearing 2 times');
                    selection.setIndexSelected(0, true, true);
                    selection.selectToIndex(2, true);
                    expect(changeCount).equals(10, 'after range selecting from 0 to 2');
                });
                it('returns false on isAllSelected when no items are selectable', function () {
                    var changeEvents = 0;
                    var selection = new index_1.Selection({
                        canSelectItem: function (item) { return false; },
                        onSelectionChanged: function () { return changeEvents++; }
                    });
                    selection.setItems(setA);
                    expect(selection.isAllSelected()).to.equal(false, 'isAllSelected was not false after initialization');
                    selection.setAllSelected(true);
                    expect(selection.isAllSelected()).to.equal(false, 'isAllSelected was not false after trying to select all the unselectables');
                    expect(changeEvents).to.equal(0, 'changeEvents were not 0');
                });
                it('resets unselectable count on setting new items', function () {
                    var canSelect = false;
                    var selection = new index_1.Selection({
                        canSelectItem: function (item) { return canSelect; }
                    });
                    selection.setItems(setA);
                    expect(selection.isAllSelected()).to.equal(false, 'isAllSelected was not false after initialization');
                    selection.setAllSelected(true);
                    expect(selection.isAllSelected()).to.equal(false, 'isAllSelected was not false after trying to select all the unselectables');
                    canSelect = true;
                    selection.setItems(setA);
                    selection.setAllSelected(true);
                    expect(selection.isAllSelected()).to.equal(true, 'isAllSelected was not false after trying to select all the unselectables');
                });
            });
        }
    }
    var _a, _b, _c, _d;
});
System.register("utilities/string", [], function(exports_50, context_50) {
    "use strict";
    var __moduleName = context_50 && context_50.id;
    var FORMAT_ARGS_REGEX, FORMAT_REGEX;
    function format(s) {
        'use strict';
        var values = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            values[_i - 1] = arguments[_i];
        }
        var args = values;
        function replace_func(match) {
            var replacement = args[match.replace(FORMAT_ARGS_REGEX, '')];
            if (replacement === null || replacement === undefined) {
                replacement = '';
            }
            return replacement;
        }
        return (s.replace(FORMAT_REGEX, replace_func));
    }
    exports_50("format", format);
    return {
        setters:[],
        execute: function() {
            FORMAT_ARGS_REGEX = /[\{\}]/g;
            FORMAT_REGEX = /\{\d+\}/g;
        }
    }
    var _a, _b, _c, _d;
});


System.import("common/DirectionalHint").then(function(DirectionalHint) {
  window.DirectionalHint = DirectionalHint.DirectionalHint;
});
System.import("utilities/Rectangle").then(function(Rectangle) {
  window.Rectangle = Rectangle;
});

System.import("utilities/object").then(function(object) {
  window.Fabric = window.Fabric || {};
  window.Fabric.object = object;
});

System.import("utilities/positioning").then(function(positioning) {
  window.Fabric = window.Fabric || {};
  window.Fabric.positioning = positioning;
});

System.import("utilities/scroll").then(function(scroll) {
  window.Fabric = window.Fabric || {};
  window.Fabric.scroll = scroll;
});
System.import("utilities/dom").then(function(dom) {
  window.Fabric = window.Fabric || {};
  window.Fabric.dom = dom;
});

System.import("utilities/eventGroup/EventGroup").then(function(eventGroup) {
  window.Fabric = window.Fabric || {};
  window.Fabric.eventGroup = eventGroup;
});

System.import("utilities/array").then(function(array) {
  window.Fabric = window.Fabric || {};
  window.Fabric.array = array;
});
