#!/usr/bin/env node
// GENERATED from @osdlc/code-stats@0.3.3 — DO NOT EDIT.
import { createRequire } from "node:module";
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node;
var __toESMCache_esm;
var __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
    var cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  if (mod && typeof mod === "object" || typeof mod === "function") {
    for (let key of __getOwnPropNames(mod))
      if (!__hasOwnProp.call(to, key))
        __defProp(to, key, {
          get: __accessProp.bind(mod, key),
          enumerable: true
        });
  }
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __exportCjs = (target, getters, setters) => {
  for (var name in getters)
    __defProp(target, name, {
      get: getters[name],
      set: setters[name],
      enumerable: true,
      configurable: true
    });
};
var __require = /* @__PURE__ */ createRequire(import.meta.url);

// ../../../../commander@12.1.0/node_modules/commander/lib/error.js
var require_error = __commonJS(function(exports) {
  class CommanderError extends Error {
    constructor(exitCode, code, message) {
      super(message);
      Error.captureStackTrace(this, this.constructor);
      this.name = this.constructor.name;
      this.code = code;
      this.exitCode = exitCode;
      this.nestedError = undefined;
    }
  }

  class InvalidArgumentError extends CommanderError {
    constructor(message) {
      super(1, "commander.invalidArgument", message);
      Error.captureStackTrace(this, this.constructor);
      this.name = this.constructor.name;
    }
  }
  exports.CommanderError = CommanderError;
  exports.InvalidArgumentError = InvalidArgumentError;
});

// ../../../../commander@12.1.0/node_modules/commander/lib/argument.js
var require_argument = __commonJS(function(exports) {
  var { InvalidArgumentError } = require_error();

  class Argument {
    constructor(name, description) {
      this.description = description || "";
      this.variadic = false;
      this.parseArg = undefined;
      this.defaultValue = undefined;
      this.defaultValueDescription = undefined;
      this.argChoices = undefined;
      switch (name[0]) {
        case "<":
          this.required = true;
          this._name = name.slice(1, -1);
          break;
        case "[":
          this.required = false;
          this._name = name.slice(1, -1);
          break;
        default:
          this.required = true;
          this._name = name;
          break;
      }
      if (this._name.length > 3 && this._name.slice(-3) === "...") {
        this.variadic = true;
        this._name = this._name.slice(0, -3);
      }
    }
    name() {
      return this._name;
    }
    _concatValue(value, previous) {
      if (previous === this.defaultValue || !Array.isArray(previous)) {
        return [value];
      }
      return previous.concat(value);
    }
    default(value, description) {
      this.defaultValue = value;
      this.defaultValueDescription = description;
      return this;
    }
    argParser(fn) {
      this.parseArg = fn;
      return this;
    }
    choices(values) {
      this.argChoices = values.slice();
      this.parseArg = (arg, previous) => {
        if (!this.argChoices.includes(arg)) {
          throw new InvalidArgumentError(`Allowed choices are ${this.argChoices.join(", ")}.`);
        }
        if (this.variadic) {
          return this._concatValue(arg, previous);
        }
        return arg;
      };
      return this;
    }
    argRequired() {
      this.required = true;
      return this;
    }
    argOptional() {
      this.required = false;
      return this;
    }
  }
  function humanReadableArgName(arg) {
    const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
    return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
  }
  exports.Argument = Argument;
  exports.humanReadableArgName = humanReadableArgName;
});

// ../../../../commander@12.1.0/node_modules/commander/lib/help.js
var require_help = __commonJS(function(exports) {
  var { humanReadableArgName } = require_argument();

  class Help {
    constructor() {
      this.helpWidth = undefined;
      this.sortSubcommands = false;
      this.sortOptions = false;
      this.showGlobalOptions = false;
    }
    visibleCommands(cmd) {
      const visibleCommands = cmd.commands.filter((cmd) => !cmd._hidden);
      const helpCommand = cmd._getHelpCommand();
      if (helpCommand && !helpCommand._hidden) {
        visibleCommands.push(helpCommand);
      }
      if (this.sortSubcommands) {
        visibleCommands.sort((a, b) => {
          return a.name().localeCompare(b.name());
        });
      }
      return visibleCommands;
    }
    compareOptions(a, b) {
      const getSortKey = (option) => {
        return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
      };
      return getSortKey(a).localeCompare(getSortKey(b));
    }
    visibleOptions(cmd) {
      const visibleOptions = cmd.options.filter((option) => !option.hidden);
      const helpOption = cmd._getHelpOption();
      if (helpOption && !helpOption.hidden) {
        const removeShort = helpOption.short && cmd._findOption(helpOption.short);
        const removeLong = helpOption.long && cmd._findOption(helpOption.long);
        if (!removeShort && !removeLong) {
          visibleOptions.push(helpOption);
        } else if (helpOption.long && !removeLong) {
          visibleOptions.push(cmd.createOption(helpOption.long, helpOption.description));
        } else if (helpOption.short && !removeShort) {
          visibleOptions.push(cmd.createOption(helpOption.short, helpOption.description));
        }
      }
      if (this.sortOptions) {
        visibleOptions.sort(this.compareOptions);
      }
      return visibleOptions;
    }
    visibleGlobalOptions(cmd) {
      if (!this.showGlobalOptions)
        return [];
      const globalOptions = [];
      for (let ancestorCmd = cmd.parent;ancestorCmd; ancestorCmd = ancestorCmd.parent) {
        const visibleOptions = ancestorCmd.options.filter((option) => !option.hidden);
        globalOptions.push(...visibleOptions);
      }
      if (this.sortOptions) {
        globalOptions.sort(this.compareOptions);
      }
      return globalOptions;
    }
    visibleArguments(cmd) {
      if (cmd._argsDescription) {
        cmd.registeredArguments.forEach((argument) => {
          argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
        });
      }
      if (cmd.registeredArguments.find((argument) => argument.description)) {
        return cmd.registeredArguments;
      }
      return [];
    }
    subcommandTerm(cmd) {
      const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
      return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + (args ? " " + args : "");
    }
    optionTerm(option) {
      return option.flags;
    }
    argumentTerm(argument) {
      return argument.name();
    }
    longestSubcommandTermLength(cmd, helper) {
      return helper.visibleCommands(cmd).reduce((max, command) => {
        return Math.max(max, helper.subcommandTerm(command).length);
      }, 0);
    }
    longestOptionTermLength(cmd, helper) {
      return helper.visibleOptions(cmd).reduce((max, option) => {
        return Math.max(max, helper.optionTerm(option).length);
      }, 0);
    }
    longestGlobalOptionTermLength(cmd, helper) {
      return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
        return Math.max(max, helper.optionTerm(option).length);
      }, 0);
    }
    longestArgumentTermLength(cmd, helper) {
      return helper.visibleArguments(cmd).reduce((max, argument) => {
        return Math.max(max, helper.argumentTerm(argument).length);
      }, 0);
    }
    commandUsage(cmd) {
      let cmdName = cmd._name;
      if (cmd._aliases[0]) {
        cmdName = cmdName + "|" + cmd._aliases[0];
      }
      let ancestorCmdNames = "";
      for (let ancestorCmd = cmd.parent;ancestorCmd; ancestorCmd = ancestorCmd.parent) {
        ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
      }
      return ancestorCmdNames + cmdName + " " + cmd.usage();
    }
    commandDescription(cmd) {
      return cmd.description();
    }
    subcommandDescription(cmd) {
      return cmd.summary() || cmd.description();
    }
    optionDescription(option) {
      const extraInfo = [];
      if (option.argChoices) {
        extraInfo.push(`choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`);
      }
      if (option.defaultValue !== undefined) {
        const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
        if (showDefault) {
          extraInfo.push(`default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`);
        }
      }
      if (option.presetArg !== undefined && option.optional) {
        extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
      }
      if (option.envVar !== undefined) {
        extraInfo.push(`env: ${option.envVar}`);
      }
      if (extraInfo.length > 0) {
        return `${option.description} (${extraInfo.join(", ")})`;
      }
      return option.description;
    }
    argumentDescription(argument) {
      const extraInfo = [];
      if (argument.argChoices) {
        extraInfo.push(`choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`);
      }
      if (argument.defaultValue !== undefined) {
        extraInfo.push(`default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`);
      }
      if (extraInfo.length > 0) {
        const extraDescripton = `(${extraInfo.join(", ")})`;
        if (argument.description) {
          return `${argument.description} ${extraDescripton}`;
        }
        return extraDescripton;
      }
      return argument.description;
    }
    formatHelp(cmd, helper) {
      const termWidth = helper.padWidth(cmd, helper);
      const helpWidth = helper.helpWidth || 80;
      const itemIndentWidth = 2;
      const itemSeparatorWidth = 2;
      function formatItem(term, description) {
        if (description) {
          const fullText = `${term.padEnd(termWidth + itemSeparatorWidth)}${description}`;
          return helper.wrap(fullText, helpWidth - itemIndentWidth, termWidth + itemSeparatorWidth);
        }
        return term;
      }
      function formatList(textArray) {
        return textArray.join(`
`).replace(/^/gm, " ".repeat(itemIndentWidth));
      }
      let output = [`Usage: ${helper.commandUsage(cmd)}`, ""];
      const commandDescription = helper.commandDescription(cmd);
      if (commandDescription.length > 0) {
        output = output.concat([
          helper.wrap(commandDescription, helpWidth, 0),
          ""
        ]);
      }
      const argumentList = helper.visibleArguments(cmd).map((argument) => {
        return formatItem(helper.argumentTerm(argument), helper.argumentDescription(argument));
      });
      if (argumentList.length > 0) {
        output = output.concat(["Arguments:", formatList(argumentList), ""]);
      }
      const optionList = helper.visibleOptions(cmd).map((option) => {
        return formatItem(helper.optionTerm(option), helper.optionDescription(option));
      });
      if (optionList.length > 0) {
        output = output.concat(["Options:", formatList(optionList), ""]);
      }
      if (this.showGlobalOptions) {
        const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
          return formatItem(helper.optionTerm(option), helper.optionDescription(option));
        });
        if (globalOptionList.length > 0) {
          output = output.concat([
            "Global Options:",
            formatList(globalOptionList),
            ""
          ]);
        }
      }
      const commandList = helper.visibleCommands(cmd).map((cmd) => {
        return formatItem(helper.subcommandTerm(cmd), helper.subcommandDescription(cmd));
      });
      if (commandList.length > 0) {
        output = output.concat(["Commands:", formatList(commandList), ""]);
      }
      return output.join(`
`);
    }
    padWidth(cmd, helper) {
      return Math.max(helper.longestOptionTermLength(cmd, helper), helper.longestGlobalOptionTermLength(cmd, helper), helper.longestSubcommandTermLength(cmd, helper), helper.longestArgumentTermLength(cmd, helper));
    }
    wrap(str, width, indent, minColumnWidth = 40) {
      const indents = " \\f\\t\\v   -   　\uFEFF";
      const manualIndent = new RegExp(`[\\n][${indents}]+`);
      if (str.match(manualIndent))
        return str;
      const columnWidth = width - indent;
      if (columnWidth < minColumnWidth)
        return str;
      const leadingStr = str.slice(0, indent);
      const columnText = str.slice(indent).replace(`\r
`, `
`);
      const indentString = " ".repeat(indent);
      const zeroWidthSpace = "​";
      const breaks = `\\s${zeroWidthSpace}`;
      const regex = new RegExp(`
|.{1,${columnWidth - 1}}([${breaks}]|$)|[^${breaks}]+?([${breaks}]|$)`, "g");
      const lines = columnText.match(regex) || [];
      return leadingStr + lines.map((line, i) => {
        if (line === `
`)
          return "";
        return (i > 0 ? indentString : "") + line.trimEnd();
      }).join(`
`);
    }
  }
  exports.Help = Help;
});

// ../../../../commander@12.1.0/node_modules/commander/lib/option.js
var require_option = __commonJS(function(exports) {
  var { InvalidArgumentError } = require_error();

  class Option {
    constructor(flags, description) {
      this.flags = flags;
      this.description = description || "";
      this.required = flags.includes("<");
      this.optional = flags.includes("[");
      this.variadic = /\w\.\.\.[>\]]$/.test(flags);
      this.mandatory = false;
      const optionFlags = splitOptionFlags(flags);
      this.short = optionFlags.shortFlag;
      this.long = optionFlags.longFlag;
      this.negate = false;
      if (this.long) {
        this.negate = this.long.startsWith("--no-");
      }
      this.defaultValue = undefined;
      this.defaultValueDescription = undefined;
      this.presetArg = undefined;
      this.envVar = undefined;
      this.parseArg = undefined;
      this.hidden = false;
      this.argChoices = undefined;
      this.conflictsWith = [];
      this.implied = undefined;
    }
    default(value, description) {
      this.defaultValue = value;
      this.defaultValueDescription = description;
      return this;
    }
    preset(arg) {
      this.presetArg = arg;
      return this;
    }
    conflicts(names) {
      this.conflictsWith = this.conflictsWith.concat(names);
      return this;
    }
    implies(impliedOptionValues) {
      let newImplied = impliedOptionValues;
      if (typeof impliedOptionValues === "string") {
        newImplied = { [impliedOptionValues]: true };
      }
      this.implied = Object.assign(this.implied || {}, newImplied);
      return this;
    }
    env(name) {
      this.envVar = name;
      return this;
    }
    argParser(fn) {
      this.parseArg = fn;
      return this;
    }
    makeOptionMandatory(mandatory = true) {
      this.mandatory = !!mandatory;
      return this;
    }
    hideHelp(hide = true) {
      this.hidden = !!hide;
      return this;
    }
    _concatValue(value, previous) {
      if (previous === this.defaultValue || !Array.isArray(previous)) {
        return [value];
      }
      return previous.concat(value);
    }
    choices(values) {
      this.argChoices = values.slice();
      this.parseArg = (arg, previous) => {
        if (!this.argChoices.includes(arg)) {
          throw new InvalidArgumentError(`Allowed choices are ${this.argChoices.join(", ")}.`);
        }
        if (this.variadic) {
          return this._concatValue(arg, previous);
        }
        return arg;
      };
      return this;
    }
    name() {
      if (this.long) {
        return this.long.replace(/^--/, "");
      }
      return this.short.replace(/^-/, "");
    }
    attributeName() {
      return camelcase(this.name().replace(/^no-/, ""));
    }
    is(arg) {
      return this.short === arg || this.long === arg;
    }
    isBoolean() {
      return !this.required && !this.optional && !this.negate;
    }
  }

  class DualOptions {
    constructor(options) {
      this.positiveOptions = new Map;
      this.negativeOptions = new Map;
      this.dualOptions = new Set;
      options.forEach((option) => {
        if (option.negate) {
          this.negativeOptions.set(option.attributeName(), option);
        } else {
          this.positiveOptions.set(option.attributeName(), option);
        }
      });
      this.negativeOptions.forEach((value, key) => {
        if (this.positiveOptions.has(key)) {
          this.dualOptions.add(key);
        }
      });
    }
    valueFromOption(value, option) {
      const optionKey = option.attributeName();
      if (!this.dualOptions.has(optionKey))
        return true;
      const preset = this.negativeOptions.get(optionKey).presetArg;
      const negativeValue = preset !== undefined ? preset : false;
      return option.negate === (negativeValue === value);
    }
  }
  function camelcase(str) {
    return str.split("-").reduce((str, word) => {
      return str + word[0].toUpperCase() + word.slice(1);
    });
  }
  function splitOptionFlags(flags) {
    let shortFlag;
    let longFlag;
    const flagParts = flags.split(/[ |,]+/);
    if (flagParts.length > 1 && !/^[[<]/.test(flagParts[1]))
      shortFlag = flagParts.shift();
    longFlag = flagParts.shift();
    if (!shortFlag && /^-[^-]$/.test(longFlag)) {
      shortFlag = longFlag;
      longFlag = undefined;
    }
    return { shortFlag, longFlag };
  }
  exports.Option = Option;
  exports.DualOptions = DualOptions;
});

// ../../../../commander@12.1.0/node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS(function(exports) {
  var maxDistance = 3;
  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > maxDistance)
      return Math.max(a.length, b.length);
    const d = [];
    for (let i = 0;i <= a.length; i++) {
      d[i] = [i];
    }
    for (let j = 0;j <= b.length; j++) {
      d[0][j] = j;
    }
    for (let j = 1;j <= b.length; j++) {
      for (let i = 1;i <= a.length; i++) {
        let cost = 1;
        if (a[i - 1] === b[j - 1]) {
          cost = 0;
        } else {
          cost = 1;
        }
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }
  function suggestSimilar(word, candidates) {
    if (!candidates || candidates.length === 0)
      return "";
    candidates = Array.from(new Set(candidates));
    const searchingOptions = word.startsWith("--");
    if (searchingOptions) {
      word = word.slice(2);
      candidates = candidates.map((candidate) => candidate.slice(2));
    }
    let similar = [];
    let bestDistance = maxDistance;
    const minSimilarity = 0.4;
    candidates.forEach((candidate) => {
      if (candidate.length <= 1)
        return;
      const distance = editDistance(word, candidate);
      const length = Math.max(word.length, candidate.length);
      const similarity = (length - distance) / length;
      if (similarity > minSimilarity) {
        if (distance < bestDistance) {
          bestDistance = distance;
          similar = [candidate];
        } else if (distance === bestDistance) {
          similar.push(candidate);
        }
      }
    });
    similar.sort((a, b) => a.localeCompare(b));
    if (searchingOptions) {
      similar = similar.map((candidate) => `--${candidate}`);
    }
    if (similar.length > 1) {
      return `
(Did you mean one of ${similar.join(", ")}?)`;
    }
    if (similar.length === 1) {
      return `
(Did you mean ${similar[0]}?)`;
    }
    return "";
  }
  exports.suggestSimilar = suggestSimilar;
});

// ../../../../commander@12.1.0/node_modules/commander/lib/command.js
var require_command = __commonJS(function(exports) {
  var EventEmitter = __require("node:events").EventEmitter;
  var childProcess = __require("node:child_process");
  var path = __require("node:path");
  var fs = __require("node:fs");
  var process2 = __require("node:process");
  var { Argument, humanReadableArgName } = require_argument();
  var { CommanderError } = require_error();
  var { Help } = require_help();
  var { Option, DualOptions } = require_option();
  var { suggestSimilar } = require_suggestSimilar();

  class Command extends EventEmitter {
    constructor(name) {
      super();
      this.commands = [];
      this.options = [];
      this.parent = null;
      this._allowUnknownOption = false;
      this._allowExcessArguments = true;
      this.registeredArguments = [];
      this._args = this.registeredArguments;
      this.args = [];
      this.rawArgs = [];
      this.processedArgs = [];
      this._scriptPath = null;
      this._name = name || "";
      this._optionValues = {};
      this._optionValueSources = {};
      this._storeOptionsAsProperties = false;
      this._actionHandler = null;
      this._executableHandler = false;
      this._executableFile = null;
      this._executableDir = null;
      this._defaultCommandName = null;
      this._exitCallback = null;
      this._aliases = [];
      this._combineFlagAndOptionalValue = true;
      this._description = "";
      this._summary = "";
      this._argsDescription = undefined;
      this._enablePositionalOptions = false;
      this._passThroughOptions = false;
      this._lifeCycleHooks = {};
      this._showHelpAfterError = false;
      this._showSuggestionAfterError = true;
      this._outputConfiguration = {
        writeOut: (str) => process2.stdout.write(str),
        writeErr: (str) => process2.stderr.write(str),
        getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : undefined,
        getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : undefined,
        outputError: (str, write) => write(str)
      };
      this._hidden = false;
      this._helpOption = undefined;
      this._addImplicitHelpCommand = undefined;
      this._helpCommand = undefined;
      this._helpConfiguration = {};
    }
    copyInheritedSettings(sourceCommand) {
      this._outputConfiguration = sourceCommand._outputConfiguration;
      this._helpOption = sourceCommand._helpOption;
      this._helpCommand = sourceCommand._helpCommand;
      this._helpConfiguration = sourceCommand._helpConfiguration;
      this._exitCallback = sourceCommand._exitCallback;
      this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
      this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
      this._allowExcessArguments = sourceCommand._allowExcessArguments;
      this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
      this._showHelpAfterError = sourceCommand._showHelpAfterError;
      this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
      return this;
    }
    _getCommandAndAncestors() {
      const result = [];
      for (let command = this;command; command = command.parent) {
        result.push(command);
      }
      return result;
    }
    command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
      let desc = actionOptsOrExecDesc;
      let opts = execOpts;
      if (typeof desc === "object" && desc !== null) {
        opts = desc;
        desc = null;
      }
      opts = opts || {};
      const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
      const cmd = this.createCommand(name);
      if (desc) {
        cmd.description(desc);
        cmd._executableHandler = true;
      }
      if (opts.isDefault)
        this._defaultCommandName = cmd._name;
      cmd._hidden = !!(opts.noHelp || opts.hidden);
      cmd._executableFile = opts.executableFile || null;
      if (args)
        cmd.arguments(args);
      this._registerCommand(cmd);
      cmd.parent = this;
      cmd.copyInheritedSettings(this);
      if (desc)
        return this;
      return cmd;
    }
    createCommand(name) {
      return new Command(name);
    }
    createHelp() {
      return Object.assign(new Help, this.configureHelp());
    }
    configureHelp(configuration) {
      if (configuration === undefined)
        return this._helpConfiguration;
      this._helpConfiguration = configuration;
      return this;
    }
    configureOutput(configuration) {
      if (configuration === undefined)
        return this._outputConfiguration;
      Object.assign(this._outputConfiguration, configuration);
      return this;
    }
    showHelpAfterError(displayHelp = true) {
      if (typeof displayHelp !== "string")
        displayHelp = !!displayHelp;
      this._showHelpAfterError = displayHelp;
      return this;
    }
    showSuggestionAfterError(displaySuggestion = true) {
      this._showSuggestionAfterError = !!displaySuggestion;
      return this;
    }
    addCommand(cmd, opts) {
      if (!cmd._name) {
        throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
      }
      opts = opts || {};
      if (opts.isDefault)
        this._defaultCommandName = cmd._name;
      if (opts.noHelp || opts.hidden)
        cmd._hidden = true;
      this._registerCommand(cmd);
      cmd.parent = this;
      cmd._checkForBrokenPassThrough();
      return this;
    }
    createArgument(name, description) {
      return new Argument(name, description);
    }
    argument(name, description, fn, defaultValue) {
      const argument = this.createArgument(name, description);
      if (typeof fn === "function") {
        argument.default(defaultValue).argParser(fn);
      } else {
        argument.default(fn);
      }
      this.addArgument(argument);
      return this;
    }
    arguments(names) {
      names.trim().split(/ +/).forEach((detail) => {
        this.argument(detail);
      });
      return this;
    }
    addArgument(argument) {
      const previousArgument = this.registeredArguments.slice(-1)[0];
      if (previousArgument && previousArgument.variadic) {
        throw new Error(`only the last argument can be variadic '${previousArgument.name()}'`);
      }
      if (argument.required && argument.defaultValue !== undefined && argument.parseArg === undefined) {
        throw new Error(`a default value for a required argument is never used: '${argument.name()}'`);
      }
      this.registeredArguments.push(argument);
      return this;
    }
    helpCommand(enableOrNameAndArgs, description) {
      if (typeof enableOrNameAndArgs === "boolean") {
        this._addImplicitHelpCommand = enableOrNameAndArgs;
        return this;
      }
      enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
      const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
      const helpDescription = description ?? "display help for command";
      const helpCommand = this.createCommand(helpName);
      helpCommand.helpOption(false);
      if (helpArgs)
        helpCommand.arguments(helpArgs);
      if (helpDescription)
        helpCommand.description(helpDescription);
      this._addImplicitHelpCommand = true;
      this._helpCommand = helpCommand;
      return this;
    }
    addHelpCommand(helpCommand, deprecatedDescription) {
      if (typeof helpCommand !== "object") {
        this.helpCommand(helpCommand, deprecatedDescription);
        return this;
      }
      this._addImplicitHelpCommand = true;
      this._helpCommand = helpCommand;
      return this;
    }
    _getHelpCommand() {
      const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
      if (hasImplicitHelpCommand) {
        if (this._helpCommand === undefined) {
          this.helpCommand(undefined, undefined);
        }
        return this._helpCommand;
      }
      return null;
    }
    hook(event, listener) {
      const allowedValues = ["preSubcommand", "preAction", "postAction"];
      if (!allowedValues.includes(event)) {
        throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
      }
      if (this._lifeCycleHooks[event]) {
        this._lifeCycleHooks[event].push(listener);
      } else {
        this._lifeCycleHooks[event] = [listener];
      }
      return this;
    }
    exitOverride(fn) {
      if (fn) {
        this._exitCallback = fn;
      } else {
        this._exitCallback = (err) => {
          if (err.code !== "commander.executeSubCommandAsync") {
            throw err;
          }
        };
      }
      return this;
    }
    _exit(exitCode, code, message) {
      if (this._exitCallback) {
        this._exitCallback(new CommanderError(exitCode, code, message));
      }
      process2.exit(exitCode);
    }
    action(fn) {
      const listener = (args) => {
        const expectedArgsCount = this.registeredArguments.length;
        const actionArgs = args.slice(0, expectedArgsCount);
        if (this._storeOptionsAsProperties) {
          actionArgs[expectedArgsCount] = this;
        } else {
          actionArgs[expectedArgsCount] = this.opts();
        }
        actionArgs.push(this);
        return fn.apply(this, actionArgs);
      };
      this._actionHandler = listener;
      return this;
    }
    createOption(flags, description) {
      return new Option(flags, description);
    }
    _callParseArg(target, value, previous, invalidArgumentMessage) {
      try {
        return target.parseArg(value, previous);
      } catch (err) {
        if (err.code === "commander.invalidArgument") {
          const message = `${invalidArgumentMessage} ${err.message}`;
          this.error(message, { exitCode: err.exitCode, code: err.code });
        }
        throw err;
      }
    }
    _registerOption(option) {
      const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
      if (matchingOption) {
        const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
        throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
      }
      this.options.push(option);
    }
    _registerCommand(command) {
      const knownBy = (cmd) => {
        return [cmd.name()].concat(cmd.aliases());
      };
      const alreadyUsed = knownBy(command).find((name) => this._findCommand(name));
      if (alreadyUsed) {
        const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
        const newCmd = knownBy(command).join("|");
        throw new Error(`cannot add command '${newCmd}' as already have command '${existingCmd}'`);
      }
      this.commands.push(command);
    }
    addOption(option) {
      this._registerOption(option);
      const oname = option.name();
      const name = option.attributeName();
      if (option.negate) {
        const positiveLongFlag = option.long.replace(/^--no-/, "--");
        if (!this._findOption(positiveLongFlag)) {
          this.setOptionValueWithSource(name, option.defaultValue === undefined ? true : option.defaultValue, "default");
        }
      } else if (option.defaultValue !== undefined) {
        this.setOptionValueWithSource(name, option.defaultValue, "default");
      }
      const handleOptionValue = (val, invalidValueMessage, valueSource) => {
        if (val == null && option.presetArg !== undefined) {
          val = option.presetArg;
        }
        const oldValue = this.getOptionValue(name);
        if (val !== null && option.parseArg) {
          val = this._callParseArg(option, val, oldValue, invalidValueMessage);
        } else if (val !== null && option.variadic) {
          val = option._concatValue(val, oldValue);
        }
        if (val == null) {
          if (option.negate) {
            val = false;
          } else if (option.isBoolean() || option.optional) {
            val = true;
          } else {
            val = "";
          }
        }
        this.setOptionValueWithSource(name, val, valueSource);
      };
      this.on("option:" + oname, (val) => {
        const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
        handleOptionValue(val, invalidValueMessage, "cli");
      });
      if (option.envVar) {
        this.on("optionEnv:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "env");
        });
      }
      return this;
    }
    _optionEx(config, flags, description, fn, defaultValue) {
      if (typeof flags === "object" && flags instanceof Option) {
        throw new Error("To add an Option object use addOption() instead of option() or requiredOption()");
      }
      const option = this.createOption(flags, description);
      option.makeOptionMandatory(!!config.mandatory);
      if (typeof fn === "function") {
        option.default(defaultValue).argParser(fn);
      } else if (fn instanceof RegExp) {
        const regex = fn;
        fn = (val, def) => {
          const m = regex.exec(val);
          return m ? m[0] : def;
        };
        option.default(defaultValue).argParser(fn);
      } else {
        option.default(fn);
      }
      return this.addOption(option);
    }
    option(flags, description, parseArg, defaultValue) {
      return this._optionEx({}, flags, description, parseArg, defaultValue);
    }
    requiredOption(flags, description, parseArg, defaultValue) {
      return this._optionEx({ mandatory: true }, flags, description, parseArg, defaultValue);
    }
    combineFlagAndOptionalValue(combine = true) {
      this._combineFlagAndOptionalValue = !!combine;
      return this;
    }
    allowUnknownOption(allowUnknown = true) {
      this._allowUnknownOption = !!allowUnknown;
      return this;
    }
    allowExcessArguments(allowExcess = true) {
      this._allowExcessArguments = !!allowExcess;
      return this;
    }
    enablePositionalOptions(positional = true) {
      this._enablePositionalOptions = !!positional;
      return this;
    }
    passThroughOptions(passThrough = true) {
      this._passThroughOptions = !!passThrough;
      this._checkForBrokenPassThrough();
      return this;
    }
    _checkForBrokenPassThrough() {
      if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
        throw new Error(`passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`);
      }
    }
    storeOptionsAsProperties(storeAsProperties = true) {
      if (this.options.length) {
        throw new Error("call .storeOptionsAsProperties() before adding options");
      }
      if (Object.keys(this._optionValues).length) {
        throw new Error("call .storeOptionsAsProperties() before setting option values");
      }
      this._storeOptionsAsProperties = !!storeAsProperties;
      return this;
    }
    getOptionValue(key) {
      if (this._storeOptionsAsProperties) {
        return this[key];
      }
      return this._optionValues[key];
    }
    setOptionValue(key, value) {
      return this.setOptionValueWithSource(key, value, undefined);
    }
    setOptionValueWithSource(key, value, source) {
      if (this._storeOptionsAsProperties) {
        this[key] = value;
      } else {
        this._optionValues[key] = value;
      }
      this._optionValueSources[key] = source;
      return this;
    }
    getOptionValueSource(key) {
      return this._optionValueSources[key];
    }
    getOptionValueSourceWithGlobals(key) {
      let source;
      this._getCommandAndAncestors().forEach((cmd) => {
        if (cmd.getOptionValueSource(key) !== undefined) {
          source = cmd.getOptionValueSource(key);
        }
      });
      return source;
    }
    _prepareUserArgs(argv2, parseOptions) {
      if (argv2 !== undefined && !Array.isArray(argv2)) {
        throw new Error("first parameter to parse must be array or undefined");
      }
      parseOptions = parseOptions || {};
      if (argv2 === undefined && parseOptions.from === undefined) {
        if (process2.versions?.electron) {
          parseOptions.from = "electron";
        }
        const execArgv2 = process2.execArgv ?? [];
        if (execArgv2.includes("-e") || execArgv2.includes("--eval") || execArgv2.includes("-p") || execArgv2.includes("--print")) {
          parseOptions.from = "eval";
        }
      }
      if (argv2 === undefined) {
        argv2 = process2.argv;
      }
      this.rawArgs = argv2.slice();
      let userArgs;
      switch (parseOptions.from) {
        case undefined:
        case "node":
          this._scriptPath = argv2[1];
          userArgs = argv2.slice(2);
          break;
        case "electron":
          if (process2.defaultApp) {
            this._scriptPath = argv2[1];
            userArgs = argv2.slice(2);
          } else {
            userArgs = argv2.slice(1);
          }
          break;
        case "user":
          userArgs = argv2.slice(0);
          break;
        case "eval":
          userArgs = argv2.slice(1);
          break;
        default:
          throw new Error(`unexpected parse option { from: '${parseOptions.from}' }`);
      }
      if (!this._name && this._scriptPath)
        this.nameFromFilename(this._scriptPath);
      this._name = this._name || "program";
      return userArgs;
    }
    parse(argv, parseOptions) {
      const userArgs = this._prepareUserArgs(argv, parseOptions);
      this._parseCommand([], userArgs);
      return this;
    }
    async parseAsync(argv, parseOptions) {
      const userArgs = this._prepareUserArgs(argv, parseOptions);
      await this._parseCommand([], userArgs);
      return this;
    }
    _executeSubCommand(subcommand, args) {
      args = args.slice();
      let launchWithNode = false;
      const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
      function findFile(baseDir, baseName) {
        const localBin = path.resolve(baseDir, baseName);
        if (fs.existsSync(localBin))
          return localBin;
        if (sourceExt.includes(path.extname(baseName)))
          return;
        const foundExt = sourceExt.find((ext) => fs.existsSync(`${localBin}${ext}`));
        if (foundExt)
          return `${localBin}${foundExt}`;
        return;
      }
      this._checkForMissingMandatoryOptions();
      this._checkForConflictingOptions();
      let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
      let executableDir = this._executableDir || "";
      if (this._scriptPath) {
        let resolvedScriptPath;
        try {
          resolvedScriptPath = fs.realpathSync(this._scriptPath);
        } catch (err) {
          resolvedScriptPath = this._scriptPath;
        }
        executableDir = path.resolve(path.dirname(resolvedScriptPath), executableDir);
      }
      if (executableDir) {
        let localFile = findFile(executableDir, executableFile);
        if (!localFile && !subcommand._executableFile && this._scriptPath) {
          const legacyName = path.basename(this._scriptPath, path.extname(this._scriptPath));
          if (legacyName !== this._name) {
            localFile = findFile(executableDir, `${legacyName}-${subcommand._name}`);
          }
        }
        executableFile = localFile || executableFile;
      }
      launchWithNode = sourceExt.includes(path.extname(executableFile));
      let proc;
      if (process2.platform !== "win32") {
        if (launchWithNode) {
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process2.execArgv).concat(args);
          proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
        } else {
          proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
        }
      } else {
        args.unshift(executableFile);
        args = incrementNodeInspectorPort(process2.execArgv).concat(args);
        proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
      }
      if (!proc.killed) {
        const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
        signals.forEach((signal) => {
          process2.on(signal, () => {
            if (proc.killed === false && proc.exitCode === null) {
              proc.kill(signal);
            }
          });
        });
      }
      const exitCallback = this._exitCallback;
      proc.on("close", (code) => {
        code = code ?? 1;
        if (!exitCallback) {
          process2.exit(code);
        } else {
          exitCallback(new CommanderError(code, "commander.executeSubCommandAsync", "(close)"));
        }
      });
      proc.on("error", (err) => {
        if (err.code === "ENOENT") {
          const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
          const executableMissing = `'${executableFile}' does not exist
 - if '${subcommand._name}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
          throw new Error(executableMissing);
        } else if (err.code === "EACCES") {
          throw new Error(`'${executableFile}' not executable`);
        }
        if (!exitCallback) {
          process2.exit(1);
        } else {
          const wrappedError = new CommanderError(1, "commander.executeSubCommandAsync", "(error)");
          wrappedError.nestedError = err;
          exitCallback(wrappedError);
        }
      });
      this.runningCommand = proc;
    }
    _dispatchSubcommand(commandName, operands, unknown) {
      const subCommand = this._findCommand(commandName);
      if (!subCommand)
        this.help({ error: true });
      let promiseChain;
      promiseChain = this._chainOrCallSubCommandHook(promiseChain, subCommand, "preSubcommand");
      promiseChain = this._chainOrCall(promiseChain, () => {
        if (subCommand._executableHandler) {
          this._executeSubCommand(subCommand, operands.concat(unknown));
        } else {
          return subCommand._parseCommand(operands, unknown);
        }
      });
      return promiseChain;
    }
    _dispatchHelpCommand(subcommandName) {
      if (!subcommandName) {
        this.help();
      }
      const subCommand = this._findCommand(subcommandName);
      if (subCommand && !subCommand._executableHandler) {
        subCommand.help();
      }
      return this._dispatchSubcommand(subcommandName, [], [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]);
    }
    _checkNumberOfArguments() {
      this.registeredArguments.forEach((arg, i) => {
        if (arg.required && this.args[i] == null) {
          this.missingArgument(arg.name());
        }
      });
      if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
        return;
      }
      if (this.args.length > this.registeredArguments.length) {
        this._excessArguments(this.args);
      }
    }
    _processArguments() {
      const myParseArg = (argument, value, previous) => {
        let parsedValue = value;
        if (value !== null && argument.parseArg) {
          const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
          parsedValue = this._callParseArg(argument, value, previous, invalidValueMessage);
        }
        return parsedValue;
      };
      this._checkNumberOfArguments();
      const processedArgs = [];
      this.registeredArguments.forEach((declaredArg, index) => {
        let value = declaredArg.defaultValue;
        if (declaredArg.variadic) {
          if (index < this.args.length) {
            value = this.args.slice(index);
            if (declaredArg.parseArg) {
              value = value.reduce((processed, v) => {
                return myParseArg(declaredArg, v, processed);
              }, declaredArg.defaultValue);
            }
          } else if (value === undefined) {
            value = [];
          }
        } else if (index < this.args.length) {
          value = this.args[index];
          if (declaredArg.parseArg) {
            value = myParseArg(declaredArg, value, declaredArg.defaultValue);
          }
        }
        processedArgs[index] = value;
      });
      this.processedArgs = processedArgs;
    }
    _chainOrCall(promise, fn) {
      if (promise && promise.then && typeof promise.then === "function") {
        return promise.then(() => fn());
      }
      return fn();
    }
    _chainOrCallHooks(promise, event) {
      let result = promise;
      const hooks = [];
      this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== undefined).forEach((hookedCommand) => {
        hookedCommand._lifeCycleHooks[event].forEach((callback) => {
          hooks.push({ hookedCommand, callback });
        });
      });
      if (event === "postAction") {
        hooks.reverse();
      }
      hooks.forEach((hookDetail) => {
        result = this._chainOrCall(result, () => {
          return hookDetail.callback(hookDetail.hookedCommand, this);
        });
      });
      return result;
    }
    _chainOrCallSubCommandHook(promise, subCommand, event) {
      let result = promise;
      if (this._lifeCycleHooks[event] !== undefined) {
        this._lifeCycleHooks[event].forEach((hook) => {
          result = this._chainOrCall(result, () => {
            return hook(this, subCommand);
          });
        });
      }
      return result;
    }
    _parseCommand(operands, unknown) {
      const parsed = this.parseOptions(unknown);
      this._parseOptionsEnv();
      this._parseOptionsImplied();
      operands = operands.concat(parsed.operands);
      unknown = parsed.unknown;
      this.args = operands.concat(unknown);
      if (operands && this._findCommand(operands[0])) {
        return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
      }
      if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
        return this._dispatchHelpCommand(operands[1]);
      }
      if (this._defaultCommandName) {
        this._outputHelpIfRequested(unknown);
        return this._dispatchSubcommand(this._defaultCommandName, operands, unknown);
      }
      if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
        this.help({ error: true });
      }
      this._outputHelpIfRequested(parsed.unknown);
      this._checkForMissingMandatoryOptions();
      this._checkForConflictingOptions();
      const checkForUnknownOptions = () => {
        if (parsed.unknown.length > 0) {
          this.unknownOption(parsed.unknown[0]);
        }
      };
      const commandEvent = `command:${this.name()}`;
      if (this._actionHandler) {
        checkForUnknownOptions();
        this._processArguments();
        let promiseChain;
        promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
        promiseChain = this._chainOrCall(promiseChain, () => this._actionHandler(this.processedArgs));
        if (this.parent) {
          promiseChain = this._chainOrCall(promiseChain, () => {
            this.parent.emit(commandEvent, operands, unknown);
          });
        }
        promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
        return promiseChain;
      }
      if (this.parent && this.parent.listenerCount(commandEvent)) {
        checkForUnknownOptions();
        this._processArguments();
        this.parent.emit(commandEvent, operands, unknown);
      } else if (operands.length) {
        if (this._findCommand("*")) {
          return this._dispatchSubcommand("*", operands, unknown);
        }
        if (this.listenerCount("command:*")) {
          this.emit("command:*", operands, unknown);
        } else if (this.commands.length) {
          this.unknownCommand();
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      } else if (this.commands.length) {
        checkForUnknownOptions();
        this.help({ error: true });
      } else {
        checkForUnknownOptions();
        this._processArguments();
      }
    }
    _findCommand(name) {
      if (!name)
        return;
      return this.commands.find((cmd) => cmd._name === name || cmd._aliases.includes(name));
    }
    _findOption(arg) {
      return this.options.find((option) => option.is(arg));
    }
    _checkForMissingMandatoryOptions() {
      this._getCommandAndAncestors().forEach((cmd) => {
        cmd.options.forEach((anOption) => {
          if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === undefined) {
            cmd.missingMandatoryOptionValue(anOption);
          }
        });
      });
    }
    _checkForConflictingLocalOptions() {
      const definedNonDefaultOptions = this.options.filter((option) => {
        const optionKey = option.attributeName();
        if (this.getOptionValue(optionKey) === undefined) {
          return false;
        }
        return this.getOptionValueSource(optionKey) !== "default";
      });
      const optionsWithConflicting = definedNonDefaultOptions.filter((option) => option.conflictsWith.length > 0);
      optionsWithConflicting.forEach((option) => {
        const conflictingAndDefined = definedNonDefaultOptions.find((defined) => option.conflictsWith.includes(defined.attributeName()));
        if (conflictingAndDefined) {
          this._conflictingOption(option, conflictingAndDefined);
        }
      });
    }
    _checkForConflictingOptions() {
      this._getCommandAndAncestors().forEach((cmd) => {
        cmd._checkForConflictingLocalOptions();
      });
    }
    parseOptions(argv) {
      const operands = [];
      const unknown = [];
      let dest = operands;
      const args = argv.slice();
      function maybeOption(arg) {
        return arg.length > 1 && arg[0] === "-";
      }
      let activeVariadicOption = null;
      while (args.length) {
        const arg = args.shift();
        if (arg === "--") {
          if (dest === unknown)
            dest.push(arg);
          dest.push(...args);
          break;
        }
        if (activeVariadicOption && !maybeOption(arg)) {
          this.emit(`option:${activeVariadicOption.name()}`, arg);
          continue;
        }
        activeVariadicOption = null;
        if (maybeOption(arg)) {
          const option = this._findOption(arg);
          if (option) {
            if (option.required) {
              const value = args.shift();
              if (value === undefined)
                this.optionMissingArgument(option);
              this.emit(`option:${option.name()}`, value);
            } else if (option.optional) {
              let value = null;
              if (args.length > 0 && !maybeOption(args[0])) {
                value = args.shift();
              }
              this.emit(`option:${option.name()}`, value);
            } else {
              this.emit(`option:${option.name()}`);
            }
            activeVariadicOption = option.variadic ? option : null;
            continue;
          }
        }
        if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
          const option = this._findOption(`-${arg[1]}`);
          if (option) {
            if (option.required || option.optional && this._combineFlagAndOptionalValue) {
              this.emit(`option:${option.name()}`, arg.slice(2));
            } else {
              this.emit(`option:${option.name()}`);
              args.unshift(`-${arg.slice(2)}`);
            }
            continue;
          }
        }
        if (/^--[^=]+=/.test(arg)) {
          const index = arg.indexOf("=");
          const option = this._findOption(arg.slice(0, index));
          if (option && (option.required || option.optional)) {
            this.emit(`option:${option.name()}`, arg.slice(index + 1));
            continue;
          }
        }
        if (maybeOption(arg)) {
          dest = unknown;
        }
        if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
          if (this._findCommand(arg)) {
            operands.push(arg);
            if (args.length > 0)
              unknown.push(...args);
            break;
          } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
            operands.push(arg);
            if (args.length > 0)
              operands.push(...args);
            break;
          } else if (this._defaultCommandName) {
            unknown.push(arg);
            if (args.length > 0)
              unknown.push(...args);
            break;
          }
        }
        if (this._passThroughOptions) {
          dest.push(arg);
          if (args.length > 0)
            dest.push(...args);
          break;
        }
        dest.push(arg);
      }
      return { operands, unknown };
    }
    opts() {
      if (this._storeOptionsAsProperties) {
        const result = {};
        const len = this.options.length;
        for (let i = 0;i < len; i++) {
          const key = this.options[i].attributeName();
          result[key] = key === this._versionOptionName ? this._version : this[key];
        }
        return result;
      }
      return this._optionValues;
    }
    optsWithGlobals() {
      return this._getCommandAndAncestors().reduce((combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()), {});
    }
    error(message, errorOptions) {
      this._outputConfiguration.outputError(`${message}
`, this._outputConfiguration.writeErr);
      if (typeof this._showHelpAfterError === "string") {
        this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
      } else if (this._showHelpAfterError) {
        this._outputConfiguration.writeErr(`
`);
        this.outputHelp({ error: true });
      }
      const config = errorOptions || {};
      const exitCode = config.exitCode || 1;
      const code = config.code || "commander.error";
      this._exit(exitCode, code, message);
    }
    _parseOptionsEnv() {
      this.options.forEach((option) => {
        if (option.envVar && option.envVar in process2.env) {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === undefined || ["default", "config", "env"].includes(this.getOptionValueSource(optionKey))) {
            if (option.required || option.optional) {
              this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
            } else {
              this.emit(`optionEnv:${option.name()}`);
            }
          }
        }
      });
    }
    _parseOptionsImplied() {
      const dualHelper = new DualOptions(this.options);
      const hasCustomOptionValue = (optionKey) => {
        return this.getOptionValue(optionKey) !== undefined && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
      };
      this.options.filter((option) => option.implied !== undefined && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(this.getOptionValue(option.attributeName()), option)).forEach((option) => {
        Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
          this.setOptionValueWithSource(impliedKey, option.implied[impliedKey], "implied");
        });
      });
    }
    missingArgument(name) {
      const message = `error: missing required argument '${name}'`;
      this.error(message, { code: "commander.missingArgument" });
    }
    optionMissingArgument(option) {
      const message = `error: option '${option.flags}' argument missing`;
      this.error(message, { code: "commander.optionMissingArgument" });
    }
    missingMandatoryOptionValue(option) {
      const message = `error: required option '${option.flags}' not specified`;
      this.error(message, { code: "commander.missingMandatoryOptionValue" });
    }
    _conflictingOption(option, conflictingOption) {
      const findBestOptionFromValue = (option) => {
        const optionKey = option.attributeName();
        const optionValue = this.getOptionValue(optionKey);
        const negativeOption = this.options.find((target) => target.negate && optionKey === target.attributeName());
        const positiveOption = this.options.find((target) => !target.negate && optionKey === target.attributeName());
        if (negativeOption && (negativeOption.presetArg === undefined && optionValue === false || negativeOption.presetArg !== undefined && optionValue === negativeOption.presetArg)) {
          return negativeOption;
        }
        return positiveOption || option;
      };
      const getErrorMessage = (option) => {
        const bestOption = findBestOptionFromValue(option);
        const optionKey = bestOption.attributeName();
        const source = this.getOptionValueSource(optionKey);
        if (source === "env") {
          return `environment variable '${bestOption.envVar}'`;
        }
        return `option '${bestOption.flags}'`;
      };
      const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
      this.error(message, { code: "commander.conflictingOption" });
    }
    unknownOption(flag) {
      if (this._allowUnknownOption)
        return;
      let suggestion = "";
      if (flag.startsWith("--") && this._showSuggestionAfterError) {
        let candidateFlags = [];
        let command = this;
        do {
          const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
          candidateFlags = candidateFlags.concat(moreFlags);
          command = command.parent;
        } while (command && !command._enablePositionalOptions);
        suggestion = suggestSimilar(flag, candidateFlags);
      }
      const message = `error: unknown option '${flag}'${suggestion}`;
      this.error(message, { code: "commander.unknownOption" });
    }
    _excessArguments(receivedArgs) {
      if (this._allowExcessArguments)
        return;
      const expected = this.registeredArguments.length;
      const s = expected === 1 ? "" : "s";
      const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
      const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
      this.error(message, { code: "commander.excessArguments" });
    }
    unknownCommand() {
      const unknownName = this.args[0];
      let suggestion = "";
      if (this._showSuggestionAfterError) {
        const candidateNames = [];
        this.createHelp().visibleCommands(this).forEach((command) => {
          candidateNames.push(command.name());
          if (command.alias())
            candidateNames.push(command.alias());
        });
        suggestion = suggestSimilar(unknownName, candidateNames);
      }
      const message = `error: unknown command '${unknownName}'${suggestion}`;
      this.error(message, { code: "commander.unknownCommand" });
    }
    version(str, flags, description) {
      if (str === undefined)
        return this._version;
      this._version = str;
      flags = flags || "-V, --version";
      description = description || "output the version number";
      const versionOption = this.createOption(flags, description);
      this._versionOptionName = versionOption.attributeName();
      this._registerOption(versionOption);
      this.on("option:" + versionOption.name(), () => {
        this._outputConfiguration.writeOut(`${str}
`);
        this._exit(0, "commander.version", str);
      });
      return this;
    }
    description(str, argsDescription) {
      if (str === undefined && argsDescription === undefined)
        return this._description;
      this._description = str;
      if (argsDescription) {
        this._argsDescription = argsDescription;
      }
      return this;
    }
    summary(str) {
      if (str === undefined)
        return this._summary;
      this._summary = str;
      return this;
    }
    alias(alias) {
      if (alias === undefined)
        return this._aliases[0];
      let command = this;
      if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
        command = this.commands[this.commands.length - 1];
      }
      if (alias === command._name)
        throw new Error("Command alias can't be the same as its name");
      const matchingCommand = this.parent?._findCommand(alias);
      if (matchingCommand) {
        const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
        throw new Error(`cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`);
      }
      command._aliases.push(alias);
      return this;
    }
    aliases(aliases) {
      if (aliases === undefined)
        return this._aliases;
      aliases.forEach((alias) => this.alias(alias));
      return this;
    }
    usage(str) {
      if (str === undefined) {
        if (this._usage)
          return this._usage;
        const args = this.registeredArguments.map((arg) => {
          return humanReadableArgName(arg);
        });
        return [].concat(this.options.length || this._helpOption !== null ? "[options]" : [], this.commands.length ? "[command]" : [], this.registeredArguments.length ? args : []).join(" ");
      }
      this._usage = str;
      return this;
    }
    name(str) {
      if (str === undefined)
        return this._name;
      this._name = str;
      return this;
    }
    nameFromFilename(filename) {
      this._name = path.basename(filename, path.extname(filename));
      return this;
    }
    executableDir(path) {
      if (path === undefined)
        return this._executableDir;
      this._executableDir = path;
      return this;
    }
    helpInformation(contextOptions) {
      const helper = this.createHelp();
      if (helper.helpWidth === undefined) {
        helper.helpWidth = contextOptions && contextOptions.error ? this._outputConfiguration.getErrHelpWidth() : this._outputConfiguration.getOutHelpWidth();
      }
      return helper.formatHelp(this, helper);
    }
    _getHelpContext(contextOptions) {
      contextOptions = contextOptions || {};
      const context = { error: !!contextOptions.error };
      let write;
      if (context.error) {
        write = (arg) => this._outputConfiguration.writeErr(arg);
      } else {
        write = (arg) => this._outputConfiguration.writeOut(arg);
      }
      context.write = contextOptions.write || write;
      context.command = this;
      return context;
    }
    outputHelp(contextOptions) {
      let deprecatedCallback;
      if (typeof contextOptions === "function") {
        deprecatedCallback = contextOptions;
        contextOptions = undefined;
      }
      const context = this._getHelpContext(contextOptions);
      this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", context));
      this.emit("beforeHelp", context);
      let helpInformation = this.helpInformation(context);
      if (deprecatedCallback) {
        helpInformation = deprecatedCallback(helpInformation);
        if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
          throw new Error("outputHelp callback must return a string or a Buffer");
        }
      }
      context.write(helpInformation);
      if (this._getHelpOption()?.long) {
        this.emit(this._getHelpOption().long);
      }
      this.emit("afterHelp", context);
      this._getCommandAndAncestors().forEach((command) => command.emit("afterAllHelp", context));
    }
    helpOption(flags, description) {
      if (typeof flags === "boolean") {
        if (flags) {
          this._helpOption = this._helpOption ?? undefined;
        } else {
          this._helpOption = null;
        }
        return this;
      }
      flags = flags ?? "-h, --help";
      description = description ?? "display help for command";
      this._helpOption = this.createOption(flags, description);
      return this;
    }
    _getHelpOption() {
      if (this._helpOption === undefined) {
        this.helpOption(undefined, undefined);
      }
      return this._helpOption;
    }
    addHelpOption(option) {
      this._helpOption = option;
      return this;
    }
    help(contextOptions) {
      this.outputHelp(contextOptions);
      let exitCode2 = process2.exitCode || 0;
      if (exitCode2 === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
        exitCode2 = 1;
      }
      this._exit(exitCode2, "commander.help", "(outputHelp)");
    }
    addHelpText(position, text) {
      const allowedValues = ["beforeAll", "before", "after", "afterAll"];
      if (!allowedValues.includes(position)) {
        throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
      }
      const helpEvent = `${position}Help`;
      this.on(helpEvent, (context) => {
        let helpStr;
        if (typeof text === "function") {
          helpStr = text({ error: context.error, command: context.command });
        } else {
          helpStr = text;
        }
        if (helpStr) {
          context.write(`${helpStr}
`);
        }
      });
      return this;
    }
    _outputHelpIfRequested(args) {
      const helpOption = this._getHelpOption();
      const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
      if (helpRequested) {
        this.outputHelp();
        this._exit(0, "commander.helpDisplayed", "(outputHelp)");
      }
    }
  }
  function incrementNodeInspectorPort(args) {
    return args.map((arg) => {
      if (!arg.startsWith("--inspect")) {
        return arg;
      }
      let debugOption;
      let debugHost = "127.0.0.1";
      let debugPort = "9229";
      let match;
      if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
        debugOption = match[1];
      } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
        debugOption = match[1];
        if (/^\d+$/.test(match[3])) {
          debugPort = match[3];
        } else {
          debugHost = match[3];
        }
      } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
        debugOption = match[1];
        debugHost = match[3];
        debugPort = match[4];
      }
      if (debugOption && debugPort !== "0") {
        return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
      }
      return arg;
    });
  }
  exports.Command = Command;
});

// ../../../../picomatch@4.0.7/node_modules/picomatch/lib/constants.js
var require_constants = __commonJS(function(exports, module) {
  var WIN_SLASH = "\\\\/";
  var WIN_NO_SLASH = `[^${WIN_SLASH}]`;
  var DEFAULT_MAX_EXTGLOB_RECURSION = 0;
  var DOT_LITERAL = "\\.";
  var PLUS_LITERAL = "\\+";
  var QMARK_LITERAL = "\\?";
  var SLASH_LITERAL = "\\/";
  var ONE_CHAR = "(?=.)";
  var QMARK = "[^/]";
  var END_ANCHOR = `(?:${SLASH_LITERAL}|$)`;
  var START_ANCHOR = `(?:^|${SLASH_LITERAL})`;
  var DOTS_SLASH = `${DOT_LITERAL}{1,2}${END_ANCHOR}`;
  var NO_DOT = `(?!${DOT_LITERAL})`;
  var NO_DOTS = `(?!${START_ANCHOR}${DOTS_SLASH})`;
  var NO_DOT_SLASH = `(?!${DOT_LITERAL}{0,1}${END_ANCHOR})`;
  var NO_DOTS_SLASH = `(?!${DOTS_SLASH})`;
  var QMARK_NO_DOT = `[^.${SLASH_LITERAL}]`;
  var STAR = `${QMARK}*?`;
  var SEP = "/";
  var POSIX_CHARS = {
    DOT_LITERAL,
    PLUS_LITERAL,
    QMARK_LITERAL,
    SLASH_LITERAL,
    ONE_CHAR,
    QMARK,
    END_ANCHOR,
    DOTS_SLASH,
    NO_DOT,
    NO_DOTS,
    NO_DOT_SLASH,
    NO_DOTS_SLASH,
    QMARK_NO_DOT,
    STAR,
    START_ANCHOR,
    SEP
  };
  var WINDOWS_CHARS = {
    ...POSIX_CHARS,
    SLASH_LITERAL: `[${WIN_SLASH}]`,
    QMARK: WIN_NO_SLASH,
    STAR: `${WIN_NO_SLASH}*?`,
    DOTS_SLASH: `${DOT_LITERAL}{1,2}(?:[${WIN_SLASH}]|$)`,
    NO_DOT: `(?!${DOT_LITERAL})`,
    NO_DOTS: `(?!(?:^|[${WIN_SLASH}])${DOT_LITERAL}{1,2}(?:[${WIN_SLASH}]|$))`,
    NO_DOT_SLASH: `(?!${DOT_LITERAL}{0,1}(?:[${WIN_SLASH}]|$))`,
    NO_DOTS_SLASH: `(?!${DOT_LITERAL}{1,2}(?:[${WIN_SLASH}]|$))`,
    QMARK_NO_DOT: `[^.${WIN_SLASH}]`,
    START_ANCHOR: `(?:^|[${WIN_SLASH}])`,
    END_ANCHOR: `(?:[${WIN_SLASH}]|$)`,
    SEP: "\\"
  };
  var POSIX_REGEX_SOURCE = {
    __proto__: null,
    alnum: "a-zA-Z0-9",
    alpha: "a-zA-Z",
    ascii: "\\x00-\\x7F",
    blank: " \\t",
    cntrl: "\\x00-\\x1F\\x7F",
    digit: "0-9",
    graph: "\\x21-\\x7E",
    lower: "a-z",
    print: "\\x20-\\x7E ",
    punct: "\\-!\"#$%&'()\\*+,./:;<=>?@[\\]^_`{|}~",
    space: " \\t\\r\\n\\v\\f",
    upper: "A-Z",
    word: "A-Za-z0-9_",
    xdigit: "A-Fa-f0-9"
  };
  module.exports = {
    DEFAULT_MAX_EXTGLOB_RECURSION,
    MAX_LENGTH: 1024 * 64,
    POSIX_REGEX_SOURCE,
    REGEX_BACKSLASH: /\\(?![*+?^${}(|)[\]])/g,
    REGEX_NON_SPECIAL_CHARS: /^[^@![\].,$*+?^{}()|\\/]+/,
    REGEX_SPECIAL_CHARS: /[-*+?.^${}(|)[\]]/,
    REGEX_SPECIAL_CHARS_BACKREF: /(\\?)((\W)(\3*))/g,
    REGEX_SPECIAL_CHARS_GLOBAL: /([-*+?.^${}(|)[\]])/g,
    REGEX_REMOVE_BACKSLASH: /(?:\[.*?[^\\]\]|\\(?=.))/g,
    REPLACEMENTS: {
      __proto__: null,
      "***": "*",
      "**/**": "**",
      "**/**/**": "**"
    },
    CHAR_0: 48,
    CHAR_9: 57,
    CHAR_UPPERCASE_A: 65,
    CHAR_LOWERCASE_A: 97,
    CHAR_UPPERCASE_Z: 90,
    CHAR_LOWERCASE_Z: 122,
    CHAR_LEFT_PARENTHESES: 40,
    CHAR_RIGHT_PARENTHESES: 41,
    CHAR_ASTERISK: 42,
    CHAR_AMPERSAND: 38,
    CHAR_AT: 64,
    CHAR_BACKWARD_SLASH: 92,
    CHAR_CARRIAGE_RETURN: 13,
    CHAR_CIRCUMFLEX_ACCENT: 94,
    CHAR_COLON: 58,
    CHAR_COMMA: 44,
    CHAR_DOT: 46,
    CHAR_DOUBLE_QUOTE: 34,
    CHAR_EQUAL: 61,
    CHAR_EXCLAMATION_MARK: 33,
    CHAR_FORM_FEED: 12,
    CHAR_FORWARD_SLASH: 47,
    CHAR_GRAVE_ACCENT: 96,
    CHAR_HASH: 35,
    CHAR_HYPHEN_MINUS: 45,
    CHAR_LEFT_ANGLE_BRACKET: 60,
    CHAR_LEFT_CURLY_BRACE: 123,
    CHAR_LEFT_SQUARE_BRACKET: 91,
    CHAR_LINE_FEED: 10,
    CHAR_NO_BREAK_SPACE: 160,
    CHAR_PERCENT: 37,
    CHAR_PLUS: 43,
    CHAR_QUESTION_MARK: 63,
    CHAR_RIGHT_ANGLE_BRACKET: 62,
    CHAR_RIGHT_CURLY_BRACE: 125,
    CHAR_RIGHT_SQUARE_BRACKET: 93,
    CHAR_SEMICOLON: 59,
    CHAR_SINGLE_QUOTE: 39,
    CHAR_SPACE: 32,
    CHAR_TAB: 9,
    CHAR_UNDERSCORE: 95,
    CHAR_VERTICAL_LINE: 124,
    CHAR_ZERO_WIDTH_NOBREAK_SPACE: 65279,
    extglobChars(chars) {
      return {
        "!": { type: "negate", open: "(?:(?!(?:", close: `))${chars.STAR})` },
        "?": { type: "qmark", open: "(?:", close: ")?" },
        "+": { type: "plus", open: "(?:", close: ")+" },
        "*": { type: "star", open: "(?:", close: ")*" },
        "@": { type: "at", open: "(?:", close: ")" }
      };
    },
    globChars(win32) {
      return win32 === true ? WINDOWS_CHARS : POSIX_CHARS;
    }
  };
});

// ../../../../picomatch@4.0.7/node_modules/picomatch/lib/utils.js
var require_utils = __commonJS(function(exports) {
  var {
    REGEX_BACKSLASH,
    REGEX_REMOVE_BACKSLASH,
    REGEX_SPECIAL_CHARS,
    REGEX_SPECIAL_CHARS_GLOBAL
  } = require_constants();
  exports.isObject = (val) => val !== null && typeof val === "object" && !Array.isArray(val);
  exports.hasRegexChars = (str) => REGEX_SPECIAL_CHARS.test(str);
  exports.isRegexChar = (str) => str.length === 1 && exports.hasRegexChars(str);
  exports.escapeRegex = (str) => str.replace(REGEX_SPECIAL_CHARS_GLOBAL, "\\$1");
  exports.toPosixSlashes = (str) => str.replace(REGEX_BACKSLASH, "/");
  exports.isWindows = () => {
    if (typeof navigator !== "undefined" && navigator.platform) {
      const platform = navigator.platform.toLowerCase();
      return platform === "win32" || platform === "windows";
    }
    if (typeof process !== "undefined" && process.platform) {
      return process.platform === "win32";
    }
    return false;
  };
  exports.removeBackslashes = (str) => {
    return str.replace(REGEX_REMOVE_BACKSLASH, (match) => {
      return match === "\\" ? "" : match;
    });
  };
  exports.escapeLast = (input, char, lastIdx) => {
    const idx = input.lastIndexOf(char, lastIdx);
    if (idx === -1)
      return input;
    if (input[idx - 1] === "\\")
      return exports.escapeLast(input, char, idx - 1);
    return `${input.slice(0, idx)}\\${input.slice(idx)}`;
  };
  exports.removePrefix = (input, state = {}) => {
    let output = input;
    if (output.startsWith("./")) {
      output = output.slice(2);
      state.prefix = "./";
    }
    return output;
  };
  exports.wrapOutput = (input, state = {}, options = {}) => {
    const prepend = options.contains ? "" : "^";
    const append = options.contains ? "" : "$";
    let output = `${prepend}(?:${input})${append}`;
    if (state.negated === true) {
      output = `(?:^(?!${output}).*$)`;
    }
    return output;
  };
  exports.basename = (path, { windows } = {}) => {
    const segs = path.split(windows ? /[\\/]/ : "/");
    const last = segs[segs.length - 1];
    if (last === "") {
      return segs[segs.length - 2];
    }
    return last;
  };
});

// ../../../../picomatch@4.0.7/node_modules/picomatch/lib/scan.js
var require_scan = __commonJS(function(exports, module) {
  var utils = require_utils();
  var {
    CHAR_ASTERISK,
    CHAR_AT,
    CHAR_BACKWARD_SLASH,
    CHAR_COMMA,
    CHAR_DOT,
    CHAR_EXCLAMATION_MARK,
    CHAR_FORWARD_SLASH,
    CHAR_LEFT_CURLY_BRACE,
    CHAR_LEFT_PARENTHESES,
    CHAR_LEFT_SQUARE_BRACKET,
    CHAR_PLUS,
    CHAR_QUESTION_MARK,
    CHAR_RIGHT_CURLY_BRACE,
    CHAR_RIGHT_PARENTHESES,
    CHAR_RIGHT_SQUARE_BRACKET
  } = require_constants();
  var isPathSeparator = (code) => {
    return code === CHAR_FORWARD_SLASH || code === CHAR_BACKWARD_SLASH;
  };
  var depth = (token) => {
    if (token.isPrefix !== true) {
      token.depth = token.isGlobstar ? Infinity : 1;
    }
  };
  var scan = (input, options) => {
    const opts = options || {};
    const length = input.length - 1;
    const scanToEnd = opts.parts === true || opts.tokens === true || opts.scanToEnd === true;
    const slashes = [];
    const tokens = [];
    const parts = [];
    let str = input;
    let index = -1;
    let start = 0;
    let lastIndex = 0;
    let isBrace = false;
    let isBracket = false;
    let isGlob = false;
    let isExtglob = false;
    let isGlobstar = false;
    let braceEscaped = false;
    let backslashes = false;
    let negated = false;
    let negatedExtglob = false;
    let finished = false;
    let braces = 0;
    let prev;
    let code;
    let token = { value: "", depth: 0, isGlob: false };
    const eos = () => index >= length;
    const peek = () => str.charCodeAt(index + 1);
    const advance = () => {
      prev = code;
      return str.charCodeAt(++index);
    };
    while (index < length) {
      code = advance();
      let next;
      if (code === CHAR_BACKWARD_SLASH) {
        backslashes = token.backslashes = true;
        code = advance();
        if (code === CHAR_LEFT_CURLY_BRACE) {
          braceEscaped = true;
        }
        continue;
      }
      if (braceEscaped === true || code === CHAR_LEFT_CURLY_BRACE) {
        braces++;
        while (eos() !== true && (code = advance())) {
          if (code === CHAR_BACKWARD_SLASH) {
            backslashes = token.backslashes = true;
            advance();
            continue;
          }
          if (code === CHAR_LEFT_CURLY_BRACE) {
            braces++;
            continue;
          }
          if (braceEscaped !== true && code === CHAR_DOT && (code = advance()) === CHAR_DOT) {
            isBrace = token.isBrace = true;
            isGlob = token.isGlob = true;
            finished = true;
            if (scanToEnd === true) {
              continue;
            }
            break;
          }
          if (braceEscaped !== true && code === CHAR_COMMA) {
            isBrace = token.isBrace = true;
            isGlob = token.isGlob = true;
            finished = true;
            if (scanToEnd === true) {
              continue;
            }
            break;
          }
          if (code === CHAR_RIGHT_CURLY_BRACE) {
            braces--;
            if (braces === 0) {
              braceEscaped = false;
              isBrace = token.isBrace = true;
              finished = true;
              break;
            }
          }
        }
        if (scanToEnd === true) {
          continue;
        }
        break;
      }
      if (code === CHAR_FORWARD_SLASH) {
        slashes.push(index);
        tokens.push(token);
        token = { value: "", depth: 0, isGlob: false };
        if (finished === true)
          continue;
        if (prev === CHAR_DOT && index === start + 1) {
          start += 2;
          continue;
        }
        lastIndex = index + 1;
        continue;
      }
      if (opts.noext !== true) {
        const isExtglobChar = code === CHAR_PLUS || code === CHAR_AT || code === CHAR_ASTERISK || code === CHAR_QUESTION_MARK || code === CHAR_EXCLAMATION_MARK;
        if (isExtglobChar === true && peek() === CHAR_LEFT_PARENTHESES) {
          isGlob = token.isGlob = true;
          isExtglob = token.isExtglob = true;
          finished = true;
          if (code === CHAR_EXCLAMATION_MARK && index === start) {
            negatedExtglob = true;
          }
          if (scanToEnd === true) {
            let parens = 0;
            while (eos() !== true && (code = advance())) {
              if (code === CHAR_BACKWARD_SLASH) {
                backslashes = token.backslashes = true;
                advance();
                continue;
              }
              if (code === CHAR_LEFT_PARENTHESES) {
                parens++;
                continue;
              }
              if (code === CHAR_RIGHT_PARENTHESES && --parens === 0) {
                finished = true;
                break;
              }
            }
            continue;
          }
          break;
        }
      }
      if (code === CHAR_ASTERISK) {
        if (prev === CHAR_ASTERISK)
          isGlobstar = token.isGlobstar = true;
        isGlob = token.isGlob = true;
        finished = true;
        if (scanToEnd === true) {
          continue;
        }
        break;
      }
      if (code === CHAR_QUESTION_MARK) {
        isGlob = token.isGlob = true;
        finished = true;
        if (scanToEnd === true) {
          continue;
        }
        break;
      }
      if (code === CHAR_LEFT_SQUARE_BRACKET) {
        while (eos() !== true && (next = advance())) {
          if (next === CHAR_BACKWARD_SLASH) {
            backslashes = token.backslashes = true;
            advance();
            continue;
          }
          if (next === CHAR_RIGHT_SQUARE_BRACKET) {
            isBracket = token.isBracket = true;
            isGlob = token.isGlob = true;
            finished = true;
            break;
          }
        }
        if (scanToEnd === true) {
          continue;
        }
        break;
      }
      if (opts.nonegate !== true && code === CHAR_EXCLAMATION_MARK && index === start) {
        negated = token.negated = true;
        start++;
        continue;
      }
      if (opts.noparen !== true && code === CHAR_LEFT_PARENTHESES) {
        isGlob = token.isGlob = true;
        if (scanToEnd === true) {
          let parens = 1;
          while (eos() !== true && (code = advance())) {
            if (code === CHAR_BACKWARD_SLASH) {
              backslashes = token.backslashes = true;
              advance();
              continue;
            }
            if (code === CHAR_LEFT_PARENTHESES) {
              parens++;
              continue;
            }
            if (code === CHAR_RIGHT_PARENTHESES && --parens === 0) {
              finished = true;
              break;
            }
          }
          continue;
        }
        break;
      }
      if (isGlob === true) {
        finished = true;
        if (scanToEnd === true) {
          continue;
        }
        break;
      }
    }
    if (opts.noext === true) {
      isExtglob = false;
      isGlob = false;
    }
    let base = str;
    let prefix = "";
    let glob = "";
    if (start > 0) {
      prefix = str.slice(0, start);
      str = str.slice(start);
      lastIndex -= start;
    }
    if (base && isGlob === true && lastIndex > 0) {
      base = str.slice(0, lastIndex);
      glob = str.slice(lastIndex);
    } else if (isGlob === true) {
      base = "";
      glob = str;
    } else {
      base = str;
    }
    if (base && base !== "" && base !== "/" && base !== str) {
      if (isPathSeparator(base.charCodeAt(base.length - 1))) {
        base = base.slice(0, -1);
      }
    }
    if (opts.unescape === true) {
      if (glob)
        glob = utils.removeBackslashes(glob);
      if (base && backslashes === true) {
        base = utils.removeBackslashes(base);
      }
    }
    const state = {
      prefix,
      input,
      start,
      base,
      glob,
      isBrace,
      isBracket,
      isGlob,
      isExtglob,
      isGlobstar,
      negated,
      negatedExtglob
    };
    if (opts.tokens === true) {
      state.maxDepth = 0;
      if (!isPathSeparator(code)) {
        tokens.push(token);
      }
      state.tokens = tokens;
    }
    if (opts.parts === true || opts.tokens === true) {
      let prevIndex;
      for (let idx = 0;idx < slashes.length; idx++) {
        const n = prevIndex !== undefined ? prevIndex + 1 : start;
        const i = slashes[idx];
        const value = input.slice(n, i);
        if (opts.tokens) {
          if (idx === 0 && start !== 0) {
            tokens[idx].isPrefix = true;
            tokens[idx].value = prefix;
          } else {
            tokens[idx].value = value;
          }
          depth(tokens[idx]);
          state.maxDepth += tokens[idx].depth;
        }
        if (i >= start) {
          parts.push(value);
          prevIndex = i;
        }
      }
      const n = prevIndex !== undefined ? prevIndex + 1 : start;
      const value = input.slice(n);
      parts.push(value);
      if (opts.tokens && prevIndex && prevIndex + 1 < input.length) {
        tokens[tokens.length - 1].value = value;
        depth(tokens[tokens.length - 1]);
        state.maxDepth += tokens[tokens.length - 1].depth;
      }
      state.slashes = slashes;
      state.parts = parts;
    }
    return state;
  };
  module.exports = scan;
});

// ../../../../picomatch@4.0.7/node_modules/picomatch/lib/parse.js
var require_parse = __commonJS(function(exports, module) {
  var constants = require_constants();
  var utils = require_utils();
  var {
    MAX_LENGTH,
    POSIX_REGEX_SOURCE,
    REGEX_NON_SPECIAL_CHARS,
    REGEX_SPECIAL_CHARS_BACKREF,
    REPLACEMENTS
  } = constants;
  var expandRange = (args, options) => {
    if (typeof options.expandRange === "function") {
      return options.expandRange(...args, options);
    }
    args.sort();
    const value = `[${args.join("-")}]`;
    try {
      new RegExp(value);
    } catch (ex) {
      return args.map((v) => utils.escapeRegex(v)).join("..");
    }
    return value;
  };
  var syntaxError = (type, char) => {
    return `Missing ${type}: "${char}" - use "\\\\${char}" to match literal characters`;
  };
  var splitTopLevel = (input) => {
    const parts = [];
    let bracket = 0;
    let paren = 0;
    let quote = 0;
    let value = "";
    let escaped = false;
    for (const ch of input) {
      if (escaped === true) {
        value += ch;
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        value += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        quote = quote === 1 ? 0 : 1;
        value += ch;
        continue;
      }
      if (quote === 0) {
        if (ch === "[") {
          bracket++;
        } else if (ch === "]" && bracket > 0) {
          bracket--;
        } else if (bracket === 0) {
          if (ch === "(") {
            paren++;
          } else if (ch === ")" && paren > 0) {
            paren--;
          } else if (ch === "|" && paren === 0) {
            parts.push(value);
            value = "";
            continue;
          }
        }
      }
      value += ch;
    }
    parts.push(value);
    return parts;
  };
  var isPlainBranch = (branch) => {
    let escaped = false;
    for (const ch of branch) {
      if (escaped === true) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (/[?*+@!()[\]{}]/.test(ch)) {
        return false;
      }
    }
    return true;
  };
  var normalizeSimpleBranch = (branch) => {
    let value = branch.trim();
    let changed = true;
    while (changed === true) {
      changed = false;
      if (/^@\([^\\()[\]{}|]+\)$/.test(value)) {
        value = value.slice(2, -1);
        changed = true;
      }
    }
    if (!isPlainBranch(value)) {
      return;
    }
    return value.replace(/\\(.)/g, "$1");
  };
  var hasRepeatedCharPrefixOverlap = (branches) => {
    const values = branches.map(normalizeSimpleBranch).filter(Boolean);
    for (let i = 0;i < values.length; i++) {
      for (let j = i + 1;j < values.length; j++) {
        const a = values[i];
        const b = values[j];
        const char = a[0];
        if (!char || a !== char.repeat(a.length) || b !== char.repeat(b.length)) {
          continue;
        }
        if (a === b || a.startsWith(b) || b.startsWith(a)) {
          return true;
        }
      }
    }
    return false;
  };
  var parseRepeatedExtglob = (pattern, requireEnd = true) => {
    if (pattern[0] !== "+" && pattern[0] !== "*" || pattern[1] !== "(") {
      return;
    }
    let bracket = 0;
    let paren = 0;
    let quote = 0;
    let escaped = false;
    for (let i = 1;i < pattern.length; i++) {
      const ch = pattern[i];
      if (escaped === true) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        quote = quote === 1 ? 0 : 1;
        continue;
      }
      if (quote === 1) {
        continue;
      }
      if (ch === "[") {
        bracket++;
        continue;
      }
      if (ch === "]" && bracket > 0) {
        bracket--;
        continue;
      }
      if (bracket > 0) {
        continue;
      }
      if (ch === "(") {
        paren++;
        continue;
      }
      if (ch === ")") {
        paren--;
        if (paren === 0) {
          if (requireEnd === true && i !== pattern.length - 1) {
            return;
          }
          return {
            type: pattern[0],
            body: pattern.slice(2, i),
            end: i
          };
        }
      }
    }
  };
  var buildCharClassStar = (chars) => {
    const source = chars.length === 1 ? utils.escapeRegex(chars[0]) : `[${chars.map((ch) => utils.escapeRegex(ch)).join("")}]`;
    return `${source}*`;
  };
  var getStarExtglobSequenceChars = (pattern) => {
    let index = 0;
    const chars = [];
    while (index < pattern.length) {
      const match = parseRepeatedExtglob(pattern.slice(index), false);
      if (!match || match.type !== "*") {
        return;
      }
      const branches = splitTopLevel(match.body).map((branch) => branch.trim());
      if (branches.length !== 1) {
        return;
      }
      const branch = normalizeSimpleBranch(branches[0]);
      if (!branch || branch.length !== 1) {
        return;
      }
      chars.push(branch);
      index += match.end + 1;
    }
    if (chars.length < 1) {
      return;
    }
    return chars;
  };
  var repeatedExtglobRecursion = (pattern) => {
    let depth = 0;
    let value = pattern.trim();
    let match = parseRepeatedExtglob(value);
    while (match) {
      depth++;
      value = match.body.trim();
      match = parseRepeatedExtglob(value);
    }
    return depth;
  };
  var analyzeRepeatedExtglob = (body, options) => {
    if (options.maxExtglobRecursion === false) {
      return { risky: false };
    }
    const max = typeof options.maxExtglobRecursion === "number" ? options.maxExtglobRecursion : constants.DEFAULT_MAX_EXTGLOB_RECURSION;
    const branches = splitTopLevel(body).map((branch) => branch.trim());
    if (branches.length > 1) {
      if (branches.some((branch) => branch === "") || branches.some((branch) => /^[*?]+$/.test(branch)) || hasRepeatedCharPrefixOverlap(branches)) {
        return { risky: true };
      }
    }
    const safeChars = [];
    let sawStarSequence = false;
    let combinable = true;
    for (const branch of branches) {
      const chars = getStarExtglobSequenceChars(branch);
      if (chars) {
        sawStarSequence = true;
        safeChars.push(...chars);
        continue;
      }
      const literal = normalizeSimpleBranch(branch);
      if (literal && literal.length === 1) {
        safeChars.push(literal);
        continue;
      }
      combinable = false;
      if (repeatedExtglobRecursion(branch) > max) {
        return { risky: true };
      }
    }
    if (sawStarSequence) {
      return combinable ? { risky: true, safeOutput: buildCharClassStar([...new Set(safeChars)]) } : { risky: true };
    }
    return { risky: false };
  };
  var parse = (input, options) => {
    if (typeof input !== "string") {
      throw new TypeError("Expected a string");
    }
    input = REPLACEMENTS[input] || input;
    const opts = { ...options };
    const max = typeof opts.maxLength === "number" ? Math.min(MAX_LENGTH, opts.maxLength) : MAX_LENGTH;
    let len = input.length;
    if (len > max) {
      throw new SyntaxError(`Input length: ${len}, exceeds maximum allowed length: ${max}`);
    }
    const bos = { type: "bos", value: "", output: opts.prepend || "" };
    const tokens = [bos];
    const capture = opts.capture ? "" : "?:";
    const PLATFORM_CHARS = constants.globChars(opts.windows);
    const EXTGLOB_CHARS = constants.extglobChars(PLATFORM_CHARS);
    const {
      DOT_LITERAL,
      PLUS_LITERAL,
      SLASH_LITERAL,
      ONE_CHAR,
      DOTS_SLASH,
      NO_DOT,
      NO_DOT_SLASH,
      NO_DOTS_SLASH,
      QMARK,
      QMARK_NO_DOT,
      STAR,
      START_ANCHOR
    } = PLATFORM_CHARS;
    const globstar = (opts) => {
      return `(${capture}(?:(?!${START_ANCHOR}${opts.dot ? DOTS_SLASH : DOT_LITERAL}).)*?)`;
    };
    const nodot = opts.dot ? "" : NO_DOT;
    const qmarkNoDot = opts.dot ? QMARK : QMARK_NO_DOT;
    let star = opts.bash === true ? globstar(opts) : STAR;
    if (opts.capture) {
      star = `(${star})`;
    }
    if (typeof opts.noext === "boolean") {
      opts.noextglob = opts.noext;
    }
    const state = {
      input,
      index: -1,
      start: 0,
      dot: opts.dot === true,
      consumed: "",
      output: "",
      prefix: "",
      backtrack: false,
      negated: false,
      brackets: 0,
      braces: 0,
      parens: 0,
      quotes: 0,
      globstar: false,
      tokens
    };
    input = utils.removePrefix(input, state);
    len = input.length;
    const extglobs = [];
    const braces = [];
    const stack = [];
    let prev = bos;
    let value;
    const eos = () => state.index === len - 1;
    const peek = state.peek = (n = 1) => input[state.index + n];
    const advance = state.advance = () => input[++state.index] || "";
    const remaining = () => input.slice(state.index + 1);
    const consume = (value = "", num = 0) => {
      state.consumed += value;
      state.index += num;
    };
    const append = (token) => {
      state.output += token.output != null ? token.output : token.value;
      consume(token.value);
    };
    const negate = () => {
      let count = 1;
      while (peek() === "!" && (peek(2) !== "(" || peek(3) === "?")) {
        advance();
        state.start++;
        count++;
      }
      if (count % 2 === 0) {
        return false;
      }
      state.negated = true;
      state.start++;
      return true;
    };
    const increment = (type) => {
      state[type]++;
      stack.push(type);
    };
    const decrement = (type) => {
      state[type]--;
      stack.pop();
    };
    const push = (tok) => {
      if (prev.type === "globstar") {
        const isBrace = state.braces > 0 && (tok.type === "comma" || tok.type === "brace");
        const isExtglob = tok.extglob === true || extglobs.length && (tok.type === "pipe" || tok.type === "paren");
        if (tok.type !== "slash" && tok.type !== "paren" && !isBrace && !isExtglob) {
          state.output = state.output.slice(0, -prev.output.length);
          prev.type = "star";
          prev.value = "*";
          prev.output = star;
          state.output += prev.output;
        }
      }
      if (extglobs.length && tok.type !== "paren") {
        extglobs[extglobs.length - 1].inner += tok.value;
      }
      if (tok.value || tok.output)
        append(tok);
      if (prev && prev.type === "text" && tok.type === "text") {
        prev.output = (prev.output || prev.value) + tok.value;
        prev.value += tok.value;
        return;
      }
      tok.prev = prev;
      tokens.push(tok);
      prev = tok;
    };
    const extglobOpen = (type, value) => {
      const token = { ...EXTGLOB_CHARS[value], conditions: 1, inner: "" };
      token.prev = prev;
      token.parens = state.parens;
      token.output = state.output;
      token.startIndex = state.index;
      token.tokensIndex = tokens.length;
      const output = (opts.capture ? "(" : "") + token.open;
      increment("parens");
      push({ type, value, output: state.output ? "" : ONE_CHAR });
      push({ type: "paren", extglob: true, value: advance(), output });
      extglobs.push(token);
    };
    const extglobClose = (token) => {
      const literal = input.slice(token.startIndex, state.index + 1);
      const body = input.slice(token.startIndex + 2, state.index);
      const analysis = analyzeRepeatedExtglob(body, opts);
      if ((token.type === "plus" || token.type === "star") && analysis.risky) {
        const safeOutput = analysis.safeOutput ? (token.output ? "" : ONE_CHAR) + (opts.capture ? `(${analysis.safeOutput})` : analysis.safeOutput) : undefined;
        const open = tokens[token.tokensIndex];
        open.type = "text";
        open.value = literal;
        open.output = safeOutput || utils.escapeRegex(literal);
        for (let i = token.tokensIndex + 1;i < tokens.length; i++) {
          tokens[i].value = "";
          tokens[i].output = "";
          delete tokens[i].suffix;
        }
        state.output = token.output + open.output;
        state.backtrack = true;
        push({ type: "paren", extglob: true, value, output: "" });
        decrement("parens");
        return;
      }
      let output = token.close + (opts.capture ? ")" : "");
      let rest;
      if (token.type === "negate") {
        let extglobStar = star;
        if (token.inner && token.inner.length > 1 && token.inner.includes("/")) {
          extglobStar = globstar(opts);
        }
        if (extglobStar !== star || eos() || /^\)+$/.test(remaining())) {
          output = token.close = `)$))${extglobStar}`;
        }
        if (token.inner.includes("*") && (rest = remaining()) && /^\.[^\\/.]+$/.test(rest)) {
          const expression = parse(rest, { ...options, fastpaths: false }).output;
          output = token.close = `)${expression})${extglobStar})`;
        }
        if (token.prev.type === "bos") {
          state.negatedExtglob = true;
        }
      }
      push({ type: "paren", extglob: true, value, output });
      decrement("parens");
    };
    if (opts.fastpaths !== false && !/(^[*!]|[/()[\]{}"])/.test(input)) {
      let backslashes = false;
      let output = input.replace(REGEX_SPECIAL_CHARS_BACKREF, (m, esc, chars, first, rest, index) => {
        if (first === "\\") {
          backslashes = true;
          return m;
        }
        if (first === "?") {
          if (esc) {
            return esc + first + (rest ? QMARK.repeat(rest.length) : "");
          }
          if (index === 0) {
            return qmarkNoDot + (rest ? QMARK.repeat(rest.length) : "");
          }
          return QMARK.repeat(chars.length);
        }
        if (first === ".") {
          return DOT_LITERAL.repeat(chars.length);
        }
        if (first === "*") {
          if (esc) {
            return esc + first + (rest ? star : "");
          }
          return star;
        }
        return esc ? m : `\\${m}`;
      });
      if (backslashes === true) {
        if (opts.unescape === true) {
          output = output.replace(/\\/g, "");
        } else {
          output = output.replace(/\\+/g, (m) => {
            return m.length % 2 === 0 ? "\\\\" : m ? "\\" : "";
          });
        }
      }
      if (output === input && opts.contains === true) {
        state.output = input;
        return state;
      }
      state.output = utils.wrapOutput(output, state, options);
      return state;
    }
    while (!eos()) {
      value = advance();
      if (value === "\x00") {
        continue;
      }
      if (value === "\\") {
        const next = peek();
        if (next === "/" && opts.bash !== true) {
          continue;
        }
        if (next === "." || next === ";") {
          continue;
        }
        if (!next) {
          value += "\\";
          push({ type: "text", value });
          continue;
        }
        const match = /^\\+/.exec(remaining());
        let slashes = 0;
        if (match && match[0].length > 2) {
          slashes = match[0].length;
          state.index += slashes;
          if (slashes % 2 !== 0) {
            value += "\\";
          }
        }
        if (opts.unescape === true) {
          value = advance();
        } else {
          value += advance();
        }
        if (state.brackets === 0) {
          push({ type: "text", value });
          continue;
        }
      }
      if (state.brackets > 0 && (value !== "]" || prev.value === "[" || prev.value === "[^")) {
        if (opts.posix !== false && value === ":") {
          const inner = prev.value.slice(1);
          if (inner.includes("[")) {
            prev.posix = true;
            if (inner.includes(":")) {
              const idx = prev.value.lastIndexOf("[");
              const pre = prev.value.slice(0, idx);
              const rest = prev.value.slice(idx + 2);
              const posix = POSIX_REGEX_SOURCE[rest];
              if (posix) {
                prev.value = pre + posix;
                state.backtrack = true;
                advance();
                if (!bos.output && tokens.indexOf(prev) === 1) {
                  bos.output = ONE_CHAR;
                }
                continue;
              }
            }
          }
        }
        if (value === "[" && peek() !== ":" || value === "-" && peek() === "]") {
          value = `\\${value}`;
        }
        if (value === "]" && (prev.value === "[" || prev.value === "[^")) {
          value = `\\${value}`;
        }
        if (opts.posix === true && value === "!" && prev.value === "[") {
          value = "^";
        }
        prev.value += value;
        append({ value });
        continue;
      }
      if (state.quotes === 1 && value !== '"') {
        value = utils.escapeRegex(value);
        prev.value += value;
        append({ value });
        continue;
      }
      if (value === '"') {
        state.quotes = state.quotes === 1 ? 0 : 1;
        if (opts.keepQuotes === true) {
          push({ type: "text", value });
        }
        continue;
      }
      if (value === "(") {
        increment("parens");
        push({ type: "paren", value });
        continue;
      }
      if (value === ")") {
        if (state.parens === 0 && opts.strictBrackets === true) {
          throw new SyntaxError(syntaxError("opening", "("));
        }
        const extglob = extglobs[extglobs.length - 1];
        if (extglob && state.parens === extglob.parens + 1) {
          extglobClose(extglobs.pop());
          continue;
        }
        push({ type: "paren", value, output: state.parens ? ")" : "\\)" });
        decrement("parens");
        continue;
      }
      if (value === "[") {
        if (opts.nobracket === true || !remaining().includes("]")) {
          if (opts.nobracket !== true && opts.strictBrackets === true) {
            throw new SyntaxError(syntaxError("closing", "]"));
          }
          value = `\\${value}`;
        } else {
          increment("brackets");
        }
        push({ type: "bracket", value });
        continue;
      }
      if (value === "]") {
        if (opts.nobracket === true || prev && prev.type === "bracket" && prev.value.length === 1) {
          push({ type: "text", value, output: `\\${value}` });
          continue;
        }
        if (state.brackets === 0) {
          if (opts.strictBrackets === true) {
            throw new SyntaxError(syntaxError("opening", "["));
          }
          push({ type: "text", value, output: `\\${value}` });
          continue;
        }
        decrement("brackets");
        const prevValue = prev.value.slice(1);
        if (prev.posix !== true && prevValue[0] === "^" && !prevValue.includes("/")) {
          value = `/${value}`;
        }
        prev.value += value;
        append({ value });
        if (opts.literalBrackets === false || utils.hasRegexChars(prevValue)) {
          continue;
        }
        const escaped = utils.escapeRegex(prev.value);
        state.output = state.output.slice(0, -prev.value.length);
        if (opts.literalBrackets === true) {
          state.output += escaped;
          prev.value = escaped;
          continue;
        }
        prev.value = `(${capture}${escaped}|${prev.value})`;
        state.output += prev.value;
        continue;
      }
      if (value === "{" && opts.nobrace !== true) {
        increment("braces");
        const open = {
          type: "brace",
          value,
          output: "(",
          outputIndex: state.output.length,
          tokensIndex: state.tokens.length
        };
        braces.push(open);
        push(open);
        continue;
      }
      if (value === "}") {
        const brace = braces[braces.length - 1];
        if (opts.nobrace === true || !brace) {
          push({ type: "text", value, output: value });
          continue;
        }
        let output = ")";
        if (brace.dots === true) {
          const arr = tokens.slice();
          const range = [];
          for (let i = arr.length - 1;i >= 0; i--) {
            tokens.pop();
            if (arr[i].type === "brace") {
              break;
            }
            if (arr[i].type !== "dots") {
              range.unshift(arr[i].value);
            }
          }
          output = expandRange(range, opts);
          state.backtrack = true;
        }
        if (brace.comma !== true && brace.dots !== true) {
          const out = state.output.slice(0, brace.outputIndex);
          const toks = state.tokens.slice(brace.tokensIndex);
          brace.value = brace.output = "\\{";
          value = output = "\\}";
          state.output = out;
          for (const t of toks) {
            state.output += t.output || t.value;
          }
        }
        push({ type: "brace", value, output });
        decrement("braces");
        braces.pop();
        continue;
      }
      if (value === "|") {
        if (extglobs.length > 0) {
          extglobs[extglobs.length - 1].conditions++;
        }
        push({ type: "text", value });
        continue;
      }
      if (value === ",") {
        let output = value;
        const brace = braces[braces.length - 1];
        if (brace && stack[stack.length - 1] === "braces") {
          brace.comma = true;
          output = "|";
        }
        push({ type: "comma", value, output });
        continue;
      }
      if (value === "/") {
        if (prev.type === "dot" && state.index === state.start + 1) {
          state.start = state.index + 1;
          state.consumed = "";
          state.output = "";
          tokens.pop();
          prev = bos;
          continue;
        }
        push({ type: "slash", value, output: SLASH_LITERAL });
        continue;
      }
      if (value === ".") {
        if (state.braces > 0 && prev.type === "dot") {
          if (prev.value === ".")
            prev.output = DOT_LITERAL;
          const brace = braces[braces.length - 1];
          prev.type = "dots";
          prev.output += value;
          prev.value += value;
          brace.dots = true;
          continue;
        }
        if (state.braces + state.parens === 0 && prev.type !== "bos" && prev.type !== "slash") {
          push({ type: "text", value, output: DOT_LITERAL });
          continue;
        }
        push({ type: "dot", value, output: DOT_LITERAL });
        continue;
      }
      if (value === "?") {
        const isGroup = prev && prev.value === "(";
        if (!isGroup && opts.noextglob !== true && peek() === "(" && peek(2) !== "?") {
          extglobOpen("qmark", value);
          continue;
        }
        if (prev && prev.type === "paren") {
          const next = peek();
          let output = value;
          if (prev.value === "(" && !/[!=<:]/.test(next) || next === "<" && !/<([!=]|\w+>)/.test(remaining())) {
            output = `\\${value}`;
          }
          push({ type: "text", value, output });
          continue;
        }
        if (opts.dot !== true && (prev.type === "slash" || prev.type === "bos")) {
          push({ type: "qmark", value, output: QMARK_NO_DOT });
          continue;
        }
        push({ type: "qmark", value, output: QMARK });
        continue;
      }
      if (value === "!") {
        if (opts.noextglob !== true && peek() === "(") {
          if (peek(2) !== "?" || !/[!=<:]/.test(peek(3))) {
            extglobOpen("negate", value);
            continue;
          }
        }
        if (opts.nonegate !== true && state.index === 0) {
          negate();
          continue;
        }
      }
      if (value === "+") {
        if (opts.noextglob !== true && peek() === "(" && peek(2) !== "?") {
          extglobOpen("plus", value);
          continue;
        }
        if (prev && prev.value === "(" || opts.regex === false) {
          push({ type: "plus", value, output: PLUS_LITERAL });
          continue;
        }
        if (prev && (prev.type === "bracket" || prev.type === "paren" || prev.type === "brace") || state.parens > 0) {
          push({ type: "plus", value });
          continue;
        }
        push({ type: "plus", value: PLUS_LITERAL });
        continue;
      }
      if (value === "@") {
        if (opts.noextglob !== true && peek() === "(" && peek(2) !== "?") {
          push({ type: "at", extglob: true, value, output: "" });
          continue;
        }
        push({ type: "text", value });
        continue;
      }
      if (value !== "*") {
        if (value === "$" || value === "^") {
          value = `\\${value}`;
        }
        const match = REGEX_NON_SPECIAL_CHARS.exec(remaining());
        if (match) {
          value += match[0];
          state.index += match[0].length;
        }
        push({ type: "text", value });
        continue;
      }
      if (prev && (prev.type === "globstar" || prev.star === true)) {
        prev.type = "star";
        prev.star = true;
        prev.value += value;
        prev.output = star;
        state.backtrack = true;
        state.globstar = true;
        consume(value);
        continue;
      }
      let rest = remaining();
      if (opts.noextglob !== true && /^\([^?]/.test(rest)) {
        extglobOpen("star", value);
        continue;
      }
      if (prev.type === "star") {
        if (opts.noglobstar === true) {
          consume(value);
          continue;
        }
        const prior = prev.prev;
        const before = prior.prev;
        const isStart = prior.type === "slash" || prior.type === "bos";
        const afterStar = before && (before.type === "star" || before.type === "globstar");
        if (opts.bash === true && (!isStart || rest[0] && rest[0] !== "/")) {
          push({ type: "star", value, output: "" });
          continue;
        }
        const isBrace = state.braces > 0 && (prior.type === "comma" || prior.type === "brace");
        const isExtglob = extglobs.length && (prior.type === "pipe" || prior.type === "paren");
        if (!isStart && prior.type !== "paren" && !isBrace && !isExtglob) {
          push({ type: "star", value, output: "" });
          continue;
        }
        while (rest.slice(0, 3) === "/**") {
          const after = input[state.index + 4];
          if (after && after !== "/") {
            break;
          }
          rest = rest.slice(3);
          consume("/**", 3);
        }
        const isEnd = eos() || state.parens > 0 && rest === ")".repeat(state.parens) && !extglobs.some((extglob) => extglob.type === "negate");
        if (prior.type === "bos" && eos()) {
          prev.type = "globstar";
          prev.value += value;
          prev.output = globstar(opts);
          state.output = prev.output;
          state.globstar = true;
          consume(value);
          continue;
        }
        if (prior.type === "slash" && prior.prev.type !== "bos" && !afterStar && isEnd) {
          state.output = state.output.slice(0, -(prior.output + prev.output).length);
          prior.output = `(?:${prior.output}`;
          prev.type = "globstar";
          prev.output = globstar(opts) + (opts.strictSlashes ? ")" : "|$)");
          prev.value += value;
          state.globstar = true;
          state.output += prior.output + prev.output;
          consume(value);
          continue;
        }
        if (prior.type === "slash" && prior.prev.type !== "bos" && rest[0] === "/") {
          const end = rest[1] !== undefined ? "|$" : "";
          state.output = state.output.slice(0, -(prior.output + prev.output).length);
          prior.output = `(?:${prior.output}`;
          prev.type = "globstar";
          prev.output = `${globstar(opts)}${SLASH_LITERAL}|${SLASH_LITERAL}${end})`;
          prev.value += value;
          state.output += prior.output + prev.output;
          state.globstar = true;
          consume(value + advance());
          push({ type: "slash", value: "/", output: "" });
          continue;
        }
        if (prior.type === "bos" && rest[0] === "/") {
          prev.type = "globstar";
          prev.value += value;
          prev.output = `(?:^|${SLASH_LITERAL}|${globstar(opts)}${SLASH_LITERAL})`;
          state.output = prev.output;
          state.globstar = true;
          consume(value + advance());
          push({ type: "slash", value: "/", output: "" });
          continue;
        }
        state.output = state.output.slice(0, -prev.output.length);
        prev.type = "globstar";
        prev.output = globstar(opts);
        prev.value += value;
        state.output += prev.output;
        state.globstar = true;
        consume(value);
        continue;
      }
      const token = { type: "star", value, output: star };
      if (opts.bash === true) {
        token.output = ".*?";
        if (prev.type === "bos" || prev.type === "slash") {
          token.output = nodot + token.output;
        }
        push(token);
        continue;
      }
      if (prev && (prev.type === "bracket" || prev.type === "paren") && opts.regex === true) {
        token.output = value;
        push(token);
        continue;
      }
      if (state.index === state.start || prev.type === "slash" || prev.type === "dot") {
        if (prev.type === "dot") {
          state.output += NO_DOT_SLASH;
          prev.output += NO_DOT_SLASH;
        } else if (opts.dot === true) {
          state.output += NO_DOTS_SLASH;
          prev.output += NO_DOTS_SLASH;
        } else {
          state.output += nodot;
          prev.output += nodot;
        }
        if (peek() !== "*") {
          state.output += ONE_CHAR;
          prev.output += ONE_CHAR;
        }
      }
      push(token);
    }
    while (state.brackets > 0) {
      if (opts.strictBrackets === true)
        throw new SyntaxError(syntaxError("closing", "]"));
      state.output = utils.escapeLast(state.output, "[");
      decrement("brackets");
    }
    while (state.parens > 0) {
      if (opts.strictBrackets === true)
        throw new SyntaxError(syntaxError("closing", ")"));
      state.output = utils.escapeLast(state.output, "(");
      decrement("parens");
    }
    while (state.braces > 0) {
      if (opts.strictBrackets === true)
        throw new SyntaxError(syntaxError("closing", "}"));
      state.output = utils.escapeLast(state.output, "{");
      decrement("braces");
    }
    if (opts.strictSlashes !== true && (prev.type === "star" || prev.type === "bracket")) {
      push({ type: "maybe_slash", value: "", output: `${SLASH_LITERAL}?` });
    }
    if (state.backtrack === true) {
      state.output = "";
      for (const token of state.tokens) {
        state.output += token.output != null ? token.output : token.value;
        if (token.suffix) {
          state.output += token.suffix;
        }
      }
    }
    return state;
  };
  parse.fastpaths = (input, options) => {
    const opts = { ...options };
    const max = typeof opts.maxLength === "number" ? Math.min(MAX_LENGTH, opts.maxLength) : MAX_LENGTH;
    const len = input.length;
    if (len > max) {
      throw new SyntaxError(`Input length: ${len}, exceeds maximum allowed length: ${max}`);
    }
    input = REPLACEMENTS[input] || input;
    const {
      DOT_LITERAL,
      SLASH_LITERAL,
      ONE_CHAR,
      DOTS_SLASH,
      NO_DOT,
      NO_DOTS,
      NO_DOTS_SLASH,
      STAR,
      START_ANCHOR
    } = constants.globChars(opts.windows);
    const nodot = opts.dot ? NO_DOTS : NO_DOT;
    const slashDot = opts.dot ? NO_DOTS_SLASH : NO_DOT;
    const capture = opts.capture ? "" : "?:";
    const state = { negated: false, prefix: "" };
    let star = opts.bash === true ? ".*?" : STAR;
    if (opts.capture) {
      star = `(${star})`;
    }
    const globstar = (opts) => {
      if (opts.noglobstar === true)
        return star;
      return `(${capture}(?:(?!${START_ANCHOR}${opts.dot ? DOTS_SLASH : DOT_LITERAL}).)*?)`;
    };
    const create = (str) => {
      switch (str) {
        case "*":
          return `${nodot}${ONE_CHAR}${star}`;
        case ".*":
          return `${DOT_LITERAL}${ONE_CHAR}${star}`;
        case "*.*":
          return `${nodot}${star}${DOT_LITERAL}${ONE_CHAR}${star}`;
        case "*/*":
          return `${nodot}${star}${SLASH_LITERAL}${ONE_CHAR}${slashDot}${star}`;
        case "**":
          return nodot + globstar(opts);
        case "**/*":
          return `(?:${nodot}${globstar(opts)}${SLASH_LITERAL})?${slashDot}${ONE_CHAR}${star}`;
        case "**/*.*":
          return `(?:${nodot}${globstar(opts)}${SLASH_LITERAL})?${slashDot}${star}${DOT_LITERAL}${ONE_CHAR}${star}`;
        case "**/.*":
          return `(?:${nodot}${globstar(opts)}${SLASH_LITERAL})?${DOT_LITERAL}${ONE_CHAR}${star}`;
        default: {
          const match = /^(.*?)\.(\w+)$/.exec(str);
          if (!match)
            return;
          const source = create(match[1]);
          if (!source)
            return;
          return source + DOT_LITERAL + match[2];
        }
      }
    };
    const output = utils.removePrefix(input, state);
    let source = create(output);
    if (source && opts.strictSlashes !== true) {
      source += `${SLASH_LITERAL}?`;
    }
    return source;
  };
  module.exports = parse;
});

// ../../../../picomatch@4.0.7/node_modules/picomatch/lib/picomatch.js
var require_picomatch = __commonJS(function(exports, module) {
  var scan = require_scan();
  var parse = require_parse();
  var utils = require_utils();
  var constants = require_constants();
  var isObject = (val) => val && typeof val === "object" && !Array.isArray(val);
  var picomatch = (glob, options, returnState = false) => {
    if (Array.isArray(glob)) {
      const fns = glob.map((input) => picomatch(input, options, returnState));
      const arrayMatcher = (str) => {
        for (const isMatch of fns) {
          const state = isMatch(str);
          if (state)
            return state;
        }
        return false;
      };
      return arrayMatcher;
    }
    const isState = isObject(glob) && glob.tokens && glob.input;
    if (glob === "" || typeof glob !== "string" && !isState) {
      throw new TypeError("Expected pattern to be a non-empty string");
    }
    const opts = options || {};
    const posix = opts.windows;
    const regex = isState ? picomatch.compileRe(glob, options) : picomatch.makeRe(glob, options, false, true);
    const state = regex.state;
    delete regex.state;
    let isIgnored = () => false;
    if (opts.ignore) {
      const ignoreOpts = { ...options, ignore: null, onMatch: null, onResult: null };
      isIgnored = picomatch(opts.ignore, ignoreOpts, returnState);
    }
    const matcher = (input, returnObject = false) => {
      const { isMatch, match, output } = picomatch.test(input, regex, options, { glob, posix });
      const result = { glob, state, regex, posix, input, output, match, isMatch };
      if (typeof opts.onResult === "function") {
        opts.onResult(result);
      }
      if (isMatch === false) {
        result.isMatch = false;
        return returnObject ? result : false;
      }
      if (isIgnored(input)) {
        if (typeof opts.onIgnore === "function") {
          opts.onIgnore(result);
        }
        result.isMatch = false;
        return returnObject ? result : false;
      }
      if (typeof opts.onMatch === "function") {
        opts.onMatch(result);
      }
      return returnObject ? result : true;
    };
    if (returnState) {
      matcher.state = state;
    }
    return matcher;
  };
  picomatch.test = (input, regex, options, { glob, posix } = {}) => {
    if (typeof input !== "string") {
      throw new TypeError("Expected input to be a string");
    }
    if (input === "") {
      return { isMatch: false, output: "" };
    }
    const opts = options || {};
    const format = opts.format || (posix ? utils.toPosixSlashes : null);
    let match = input === glob;
    let output = match && format ? format(input) : input;
    if (match === false) {
      output = format ? format(input) : input;
      match = output === glob;
    }
    if (match === false || opts.capture === true) {
      if (opts.matchBase === true || opts.basename === true) {
        match = picomatch.matchBase(input, regex, options, posix);
      } else {
        match = regex.exec(output);
      }
    }
    return { isMatch: Boolean(match), match, output };
  };
  picomatch.matchBase = (input, glob, options, posix = options && options.windows) => {
    const regex = glob instanceof RegExp ? glob : picomatch.makeRe(glob, options);
    return regex.test(utils.basename(input, { windows: posix }));
  };
  picomatch.isMatch = (str, patterns, options) => picomatch(patterns, options)(str);
  picomatch.parse = (pattern, options) => {
    if (Array.isArray(pattern))
      return pattern.map((p) => picomatch.parse(p, options));
    return parse(pattern, { ...options, fastpaths: false });
  };
  picomatch.scan = (input, options) => scan(input, options);
  picomatch.compileRe = (state, options, returnOutput = false, returnState = false) => {
    if (returnOutput === true) {
      return state.output;
    }
    const opts = options || {};
    const prepend = opts.contains ? "" : "^";
    const append = opts.contains ? "" : "$";
    let source = `${prepend}(?:${state.output})${append}`;
    if (state && state.negated === true) {
      source = `^(?!${source}).*$`;
    }
    const regex = picomatch.toRegex(source, options);
    if (returnState === true) {
      regex.state = state;
    }
    return regex;
  };
  picomatch.makeRe = (input, options = {}, returnOutput = false, returnState = false) => {
    if (!input || typeof input !== "string") {
      throw new TypeError("Expected a non-empty string");
    }
    let parsed = { negated: false, fastpaths: true };
    if (options.fastpaths !== false && (input[0] === "." || input[0] === "*")) {
      parsed.output = parse.fastpaths(input, options);
    }
    if (!parsed.output) {
      parsed = parse(input, options);
    }
    return picomatch.compileRe(parsed, options, returnOutput, returnState);
  };
  picomatch.toRegex = (source, options) => {
    try {
      const opts = options || {};
      return new RegExp(source, opts.flags || (opts.nocase ? "i" : ""));
    } catch (err) {
      if (options && options.debug === true)
        throw err;
      return /$^/;
    }
  };
  picomatch.constants = constants;
  module.exports = picomatch;
});

// ../../../../picomatch@4.0.7/node_modules/picomatch/index.js
var require_picomatch2 = __commonJS(function(exports, module) {
  var pico = require_picomatch();
  var utils = require_utils();
  function picomatch(glob, options, returnState = false) {
    if (options && (options.windows === null || options.windows === undefined)) {
      options = { ...options, windows: utils.isWindows() };
    }
    return pico(glob, options, returnState);
  }
  Object.assign(picomatch, pico);
  module.exports = picomatch;
});

// ../../../../lru-cache@11.5.3/node_modules/lru-cache/dist/commonjs/node/index.min.js
var require_index_min = __commonJS(function(exports) {
  var j = (u, t) => () => (t || u((t = { exports: {} }).exports, t), t.exports);
  var I = j((O) => {
    Object.defineProperty(O, "__esModule", { value: true });
    O.tracing = O.metrics = undefined;
    var U = __require("node:diagnostics_channel");
    O.metrics = (0, U.channel)("lru-cache:metrics");
    O.tracing = (0, U.tracingChannel)("lru-cache");
  });
  var P = j((R) => {
    Object.defineProperty(R, "__esModule", { value: true });
    R.defaultPerf = undefined;
    R.defaultPerf = typeof performance == "object" && performance && typeof performance.now == "function" ? performance : Date;
  });
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.LRUCache = undefined;
  var g = I();
  var N = P();
  var C = () => g.metrics.hasSubscribers || g.tracing.hasSubscribers;
  var k = new Set;
  var G = typeof process == "object" && process ? process : {};
  var V = (u, t, e, i) => {
    typeof G.emitWarning == "function" ? G.emitWarning(u, t, e, i) : console.error(`[${e}] ${t}: ${u}`);
  };
  var q = (u) => !k.has(u);
  var T = (u) => !!u && u === Math.floor(u) && u > 0 && isFinite(u);
  var H = (u) => T(u) ? u <= Math.pow(2, 8) ? Uint8Array : u <= Math.pow(2, 16) ? Uint16Array : u <= Math.pow(2, 32) ? Uint32Array : u <= Number.MAX_SAFE_INTEGER ? W : null : null;
  var W = class extends Array {
    constructor(t) {
      super(t), this.fill(0);
    }
  };
  var L = class u {
    heap;
    length;
    static #o = false;
    static create(t) {
      let e = H(t);
      if (!e)
        return [];
      u.#o = true;
      let i = new u(t, e);
      return u.#o = false, i;
    }
    constructor(t, e) {
      if (!u.#o)
        throw new TypeError("instantiate Stack using Stack.create(n)");
      this.heap = new e(t), this.length = 0;
    }
    push(t) {
      this.heap[this.length++] = t;
    }
    pop() {
      return this.heap[--this.length];
    }
  };
  var M = class u {
    #o;
    #c;
    #m;
    #W;
    #S;
    #x;
    #j;
    #w;
    get perf() {
      return this.#w;
    }
    ttl;
    ttlResolution;
    ttlAutopurge;
    updateAgeOnGet;
    updateAgeOnHas;
    allowStale;
    noDisposeOnSet;
    noUpdateTTL;
    maxEntrySize;
    sizeCalculation;
    noDeleteOnFetchRejection;
    noDeleteOnStaleGet;
    allowStaleOnFetchAbort;
    allowStaleOnFetchRejection;
    ignoreFetchAbort;
    backgroundFetchSize;
    #n;
    #b;
    #s;
    #i;
    #t;
    #l;
    #u;
    #a;
    #h;
    #_;
    #r;
    #y;
    #F;
    #d;
    #g;
    #T;
    #U;
    #f;
    #R;
    static unsafeExposeInternals(t) {
      return { starts: t.#F, ttls: t.#d, autopurgeTimers: t.#g, sizes: t.#y, keyMap: t.#s, keyList: t.#i, valList: t.#t, next: t.#l, prev: t.#u, get head() {
        return t.#a;
      }, get tail() {
        return t.#h;
      }, free: t.#_, isBackgroundFetch: (e) => t.#e(e), backgroundFetch: (e, i, s, n) => t.#G(e, i, s, n), moveToTail: (e) => t.#M(e), indexes: (e) => t.#A(e), rindexes: (e) => t.#z(e), isStale: (e) => t.#p(e) };
    }
    get max() {
      return this.#o;
    }
    get maxSize() {
      return this.#c;
    }
    get calculatedSize() {
      return this.#b;
    }
    get size() {
      return this.#n;
    }
    get fetchMethod() {
      return this.#x;
    }
    get memoMethod() {
      return this.#j;
    }
    get dispose() {
      return this.#m;
    }
    get onInsert() {
      return this.#W;
    }
    get disposeAfter() {
      return this.#S;
    }
    constructor(t) {
      let { max: e = 0, ttl: i, ttlResolution: s = 1, ttlAutopurge: n, updateAgeOnGet: o, updateAgeOnHas: l, allowStale: h, dispose: r, onInsert: c, disposeAfter: w, noDisposeOnSet: y, noUpdateTTL: d, maxSize: p = 0, maxEntrySize: f = 0, sizeCalculation: _, fetchMethod: a, memoMethod: S, noDeleteOnFetchRejection: F, noDeleteOnStaleGet: b, allowStaleOnFetchRejection: m, allowStaleOnFetchAbort: A, ignoreFetchAbort: z, backgroundFetchSize: x = 1, perf: v } = t;
      if (this.backgroundFetchSize = x, v !== undefined && typeof v?.now != "function")
        throw new TypeError("perf option must have a now() method if specified");
      if (this.#w = v ?? N.defaultPerf, e !== 0 && !T(e))
        throw new TypeError("max option must be a nonnegative integer");
      let E = e ? H(e) : Array;
      if (!E)
        throw new Error("invalid max value: " + e);
      if (this.#o = e, this.#c = p, this.maxEntrySize = f || this.#c, this.sizeCalculation = _, this.sizeCalculation) {
        if (!this.#c && !this.maxEntrySize)
          throw new TypeError("cannot set sizeCalculation without setting maxSize or maxEntrySize");
        if (typeof this.sizeCalculation != "function")
          throw new TypeError("sizeCalculation set to non-function");
      }
      if (S !== undefined && typeof S != "function")
        throw new TypeError("memoMethod must be a function if defined");
      if (this.#j = S, a !== undefined && typeof a != "function")
        throw new TypeError("fetchMethod must be a function if specified");
      if (this.#x = a, this.#U = !!a, this.#s = new Map, this.#i = Array.from({ length: e }).fill(undefined), this.#t = Array.from({ length: e }).fill(undefined), this.#l = new E(e), this.#u = new E(e), this.#a = 0, this.#h = 0, this.#_ = L.create(e), this.#n = 0, this.#b = 0, typeof r == "function" && (this.#m = r), typeof c == "function" && (this.#W = c), typeof w == "function" ? (this.#S = w, this.#r = []) : (this.#S = undefined, this.#r = undefined), this.#T = !!this.#m, this.#R = !!this.#W, this.#f = !!this.#S, this.noDisposeOnSet = !!y, this.noUpdateTTL = !!d, this.noDeleteOnFetchRejection = !!F, this.allowStaleOnFetchRejection = !!m, this.allowStaleOnFetchAbort = !!A, this.ignoreFetchAbort = !!z, this.maxEntrySize !== 0) {
        if (this.#c !== 0 && !T(this.#c))
          throw new TypeError("maxSize must be a positive integer if specified");
        if (!T(this.maxEntrySize))
          throw new TypeError("maxEntrySize must be a positive integer if specified");
        this.#X();
      }
      if (this.allowStale = !!h, this.noDeleteOnStaleGet = !!b, this.updateAgeOnGet = !!o, this.updateAgeOnHas = !!l, this.ttlResolution = T(s) || s === 0 ? s : 1, this.ttlAutopurge = !!n, this.ttl = i || 0, this.ttl) {
        if (!T(this.ttl))
          throw new TypeError("ttl must be a positive integer if specified");
        this.#k();
      }
      if (this.#o === 0 && this.ttl === 0 && this.#c === 0)
        throw new TypeError("At least one of max, maxSize, or ttl is required");
      if (!this.ttlAutopurge && !this.#o && !this.#c) {
        let D = "LRU_CACHE_UNBOUNDED";
        q(D) && (k.add(D), V("TTL caching without ttlAutopurge, max, or maxSize can result in unbounded memory consumption.", "UnboundedCacheWarning", D, u));
      }
    }
    getRemainingTTL(t) {
      return this.#s.has(t) ? 1 / 0 : 0;
    }
    #k() {
      let t = new W(this.#o), e = new W(this.#o);
      this.#d = t, this.#F = e;
      let i = this.ttlAutopurge ? Array.from({ length: this.#o }) : undefined;
      this.#g = i, this.#H = (h, r, c = this.#w.now()) => {
        e[h] = r !== 0 ? c : 0, t[h] = r, s(h, r);
      }, this.#D = (h) => {
        e[h] = t[h] !== 0 ? this.#w.now() : 0, s(h, t[h]);
      };
      let s = this.ttlAutopurge ? (h, r) => {
        if (i?.[h] && (clearTimeout(i[h]), i[h] = undefined), r && r !== 0 && i) {
          let c = setTimeout(() => {
            this.#p(h) ? (this.#v(this.#i[h], "expire"), i[h] = undefined) : s(h, l(h));
          }, r + 1);
          c.unref && c.unref(), i[h] = c;
        }
      } : () => {};
      this.#E = (h, r) => {
        if (t[r]) {
          let c = t[r], w = e[r];
          if (!c || !w)
            return;
          h.ttl = c, h.start = w, h.now = n || o();
          let y = h.now - w;
          h.remainingTTL = c - y;
        }
      };
      let n = 0, o = () => {
        let h = this.#w.now();
        if (this.ttlResolution > 0) {
          n = h;
          let r = setTimeout(() => n = 0, this.ttlResolution);
          r.unref && r.unref();
        }
        return h;
      };
      this.getRemainingTTL = (h) => {
        let r = this.#s.get(h);
        return r === undefined ? 0 : l(r);
      };
      let l = (h) => {
        let r = t[h], c = e[h];
        if (!r || !c)
          return 1 / 0;
        let w = (n || o()) - c;
        return r - w;
      };
      this.#p = (h) => {
        let r = e[h], c = t[h];
        return !!c && !!r && (n || o()) - r > c;
      };
    }
    #D = () => {};
    #E = () => {};
    #H = () => {};
    #p = () => false;
    #X() {
      let t = new W(this.#o);
      this.#b = 0, this.#y = t, this.#C = (e) => {
        this.#b -= t[e], t[e] = 0;
      }, this.#N = (e, i, s, n) => {
        if (!T(s)) {
          if (this.#e(i))
            return this.backgroundFetchSize;
          if (n) {
            if (typeof n != "function")
              throw new TypeError("sizeCalculation must be a function");
            if (s = n(i, e), !T(s))
              throw new TypeError("sizeCalculation return invalid (expect positive integer)");
          } else
            throw new TypeError("invalid size value (must be positive integer). When maxSize or maxEntrySize is used, sizeCalculation or size must be set.");
        }
        return s;
      }, this.#I = (e, i, s) => {
        if (t[e] = i, this.#c) {
          let n = this.#c - t[e];
          for (;this.#b > n; )
            this.#P(true);
        }
        this.#b += t[e], s && (s.entrySize = i, s.totalCalculatedSize = this.#b);
      };
    }
    #C = (t) => {};
    #I = (t, e, i) => {};
    #N = (t, e, i, s) => {
      if (i || s)
        throw new TypeError("cannot set size without setting maxSize or maxEntrySize on cache");
      return 0;
    };
    *#A({ allowStale: t = this.allowStale } = {}) {
      if (this.#n)
        for (let e = this.#h;this.#V(e) && ((t || !this.#p(e)) && (yield e), e !== this.#a); )
          e = this.#u[e];
    }
    *#z({ allowStale: t = this.allowStale } = {}) {
      if (this.#n)
        for (let e = this.#a;this.#V(e) && ((t || !this.#p(e)) && (yield e), e !== this.#h); )
          e = this.#l[e];
    }
    #V(t) {
      return t !== undefined && this.#s.get(this.#i[t]) === t;
    }
    *entries() {
      for (let t of this.#A())
        this.#t[t] !== undefined && this.#i[t] !== undefined && !this.#e(this.#t[t]) && (yield [this.#i[t], this.#t[t]]);
    }
    *rentries() {
      for (let t of this.#z())
        this.#t[t] !== undefined && this.#i[t] !== undefined && !this.#e(this.#t[t]) && (yield [this.#i[t], this.#t[t]]);
    }
    *keys() {
      for (let t of this.#A()) {
        let e = this.#i[t];
        e !== undefined && !this.#e(this.#t[t]) && (yield e);
      }
    }
    *rkeys() {
      for (let t of this.#z()) {
        let e = this.#i[t];
        e !== undefined && !this.#e(this.#t[t]) && (yield e);
      }
    }
    *values() {
      for (let t of this.#A())
        this.#t[t] !== undefined && !this.#e(this.#t[t]) && (yield this.#t[t]);
    }
    *rvalues() {
      for (let t of this.#z())
        this.#t[t] !== undefined && !this.#e(this.#t[t]) && (yield this.#t[t]);
    }
    [Symbol.iterator]() {
      return this.entries();
    }
    [Symbol.toStringTag] = "LRUCache";
    find(t, e = {}) {
      for (let i of this.#A()) {
        let s = this.#t[i], n = this.#e(s) ? s.__staleWhileFetching : s;
        if (n !== undefined && t(n, this.#i[i], this))
          return this.#L(this.#i[i], e);
      }
    }
    forEach(t, e = this) {
      for (let i of this.#A()) {
        let s = this.#t[i], n = this.#e(s) ? s.__staleWhileFetching : s;
        n !== undefined && t.call(e, n, this.#i[i], this);
      }
    }
    rforEach(t, e = this) {
      for (let i of this.#z()) {
        let s = this.#t[i], n = this.#e(s) ? s.__staleWhileFetching : s;
        n !== undefined && t.call(e, n, this.#i[i], this);
      }
    }
    purgeStale() {
      let t = false;
      for (let e of this.#z({ allowStale: true }))
        this.#p(e) && (this.#v(this.#i[e], "expire"), t = true);
      return t;
    }
    info(t) {
      let e = this.#s.get(t);
      if (e === undefined)
        return;
      let i = this.#t[e], s = this.#e(i) ? i.__staleWhileFetching : i;
      if (s === undefined)
        return;
      let n = { value: s };
      if (this.#d && this.#F) {
        let o = this.#d[e], l = this.#F[e];
        if (o && l) {
          let h = o - (this.#w.now() - l);
          n.ttl = h, n.start = Date.now();
        }
      }
      return this.#y && (n.size = this.#y[e]), n;
    }
    dump() {
      let t = [];
      for (let e of this.#A({ allowStale: true })) {
        let i = this.#i[e], s = this.#t[e], n = this.#e(s) ? s.__staleWhileFetching : s;
        if (n === undefined || i === undefined)
          continue;
        let o = { value: n };
        if (this.#d && this.#F) {
          o.ttl = this.#d[e];
          let l = this.#w.now() - this.#F[e];
          o.start = Math.floor(Date.now() - l);
        }
        this.#y && (o.size = this.#y[e]), t.unshift([i, o]);
      }
      return t;
    }
    load(t) {
      this.clear();
      for (let [e, i] of t) {
        if (i.start) {
          let s = Date.now() - i.start;
          i.start = this.#w.now() - s;
        }
        this.#O(e, i.value, i);
      }
    }
    set(t, e, i = {}) {
      let { status: s = g.metrics.hasSubscribers ? {} : undefined } = i;
      i.status = s, s && (s.op = "set", s.key = t, e !== undefined && (s.value = e), s.cache = this);
      let n = this.#O(t, e, i);
      return s && g.metrics.hasSubscribers && g.metrics.publish(s), n;
    }
    #O(t, e, i, s) {
      let { ttl: n = this.ttl, start: o, noDisposeOnSet: l = this.noDisposeOnSet, sizeCalculation: h = this.sizeCalculation, status: r } = i, c = this.#e(e);
      if (e === undefined)
        return r && (r.set = "deleted"), this.delete(t), this;
      let { noUpdateTTL: w = this.noUpdateTTL } = i;
      r && !c && (r.value = e);
      let y = this.#N(t, e, i.size || 0, h, r);
      if (this.maxEntrySize && y > this.maxEntrySize)
        return this.#v(t, "set"), r && (r.set = "miss", r.maxEntrySizeExceeded = true), this;
      let d = this.#n === 0 ? undefined : this.#s.get(t);
      if (d === undefined)
        d = this.#n === 0 ? this.#h : this.#_.length !== 0 ? this.#_.pop() : this.#n === this.#o ? this.#P(false) : this.#n, this.#i[d] = t, this.#t[d] = e, this.#s.set(t, d), this.#l[this.#h] = d, this.#u[d] = this.#h, this.#h = d, this.#n++, this.#I(d, y, r), r && (r.set = "add"), w = false, this.#R && !c && this.#W?.(e, t, "add");
      else {
        this.#M(d);
        let p = this.#t[d];
        if (e !== p) {
          if (!l)
            if (this.#e(p)) {
              p !== s && p.__abortController.abort(new Error("replaced"));
              let { __staleWhileFetching: f } = p;
              f !== undefined && f !== e && (this.#T && this.#m?.(f, t, "set"), this.#f && this.#r?.push([f, t, "set"]));
            } else
              this.#T && this.#m?.(p, t, "set"), this.#f && this.#r?.push([p, t, "set"]);
          if (this.#C(d), this.#I(d, y, r), this.#t[d] = e, !c) {
            let f = p && this.#e(p) ? p.__staleWhileFetching : p, _ = f === undefined ? "add" : e !== f ? "replace" : "update";
            r && (r.set = _, f !== undefined && (r.oldValue = f)), this.#R && this.onInsert?.(e, t, _);
          }
        } else
          c || (r && (r.set = "update"), this.#R && this.onInsert?.(e, t, "update"));
      }
      if (n !== 0 && !this.#d && this.#k(), this.#d && (w || this.#H(d, n, o), r && this.#E(r, d)), !l && this.#f && this.#r) {
        let p = this.#r, f;
        for (;f = p?.shift(); )
          this.#S?.(...f);
      }
      return this;
    }
    pop() {
      try {
        for (;this.#n; ) {
          let t = this.#t[this.#a];
          if (this.#P(true), this.#e(t)) {
            if (t.__staleWhileFetching)
              return t.__staleWhileFetching;
          } else if (t !== undefined)
            return t;
        }
      } finally {
        if (this.#f && this.#r) {
          let t = this.#r, e;
          for (;e = t?.shift(); )
            this.#S?.(...e);
        }
      }
    }
    #P(t) {
      let e = this.#a, i = this.#i[e], s = this.#t[e], n = this.#e(s);
      n && s.__abortController.abort(new Error("evicted"));
      let o = n ? s.__staleWhileFetching : s;
      return (this.#T || this.#f) && o !== undefined && (this.#T && this.#m?.(o, i, "evict"), this.#f && this.#r?.push([o, i, "evict"])), this.#C(e), this.#g?.[e] && (clearTimeout(this.#g[e]), this.#g[e] = undefined), t && (this.#i[e] = undefined, this.#t[e] = undefined, this.#_.push(e)), this.#n === 1 ? (this.#a = this.#h = 0, this.#_.length = 0) : this.#a = this.#l[e], this.#s.delete(i), this.#n--, e;
    }
    has(t, e = {}) {
      let { status: i = g.metrics.hasSubscribers ? {} : undefined } = e;
      e.status = i, i && (i.op = "has", i.key = t, i.cache = this);
      let s = this.#Y(t, e);
      return g.metrics.hasSubscribers && g.metrics.publish(i), s;
    }
    #Y(t, e = {}) {
      let { updateAgeOnHas: i = this.updateAgeOnHas, status: s } = e, n = this.#s.get(t);
      if (n !== undefined) {
        let o = this.#t[n];
        if (this.#e(o) && o.__staleWhileFetching === undefined)
          return false;
        if (this.#p(n))
          s && (s.has = "stale", this.#E(s, n));
        else
          return i && this.#D(n), s && (s.has = "hit", this.#E(s, n)), true;
      } else
        s && (s.has = "miss");
      return false;
    }
    peek(t, e = {}) {
      let { status: i = C() ? {} : undefined } = e;
      i && (i.op = "peek", i.key = t, i.cache = this), e.status = i;
      let s = this.#J(t, e);
      return g.metrics.hasSubscribers && g.metrics.publish(i), s;
    }
    #J(t, e) {
      let { status: i, allowStale: s = this.allowStale } = e, n = this.#s.get(t);
      if (n === undefined || !s && this.#p(n)) {
        i && (i.peek = n === undefined ? "miss" : "stale");
        return;
      }
      let o = this.#t[n], l = this.#e(o) ? o.__staleWhileFetching : o;
      return i && (l !== undefined ? (i.peek = "hit", i.value = l) : i.peek = "miss"), l;
    }
    #G(t, e, i, s) {
      let n = e === undefined ? undefined : this.#t[e];
      if (this.#e(n))
        return n;
      let o = new AbortController, { signal: l } = i;
      l?.addEventListener("abort", () => o.abort(l.reason), { signal: o.signal });
      let h = { signal: o.signal, options: i, context: s }, r = (f, _ = false) => {
        let { aborted: a } = o.signal, S = i.ignoreFetchAbort && f !== undefined, F = i.ignoreFetchAbort || !!(i.allowStaleOnFetchAbort && f !== undefined);
        if (i.status && (a && !_ ? (i.status.fetchAborted = true, i.status.fetchError = o.signal.reason, S && (i.status.fetchAbortIgnored = true)) : i.status.fetchResolved = true), a && !S && !_)
          return w(o.signal.reason, F);
        let b = d, m = this.#t[e];
        return (m === d || m === undefined && S && _) && (f === undefined ? b.__staleWhileFetching !== undefined ? this.#t[e] = b.__staleWhileFetching : this.#v(t, "fetch") : (i.status && (i.status.fetchUpdated = true), this.#O(t, f, h.options, b))), f;
      }, c = (f) => (i.status && (i.status.fetchRejected = true, i.status.fetchError = f), w(f, false)), w = (f, _) => {
        let { aborted: a } = o.signal, S = a && i.allowStaleOnFetchAbort, F = S || i.allowStaleOnFetchRejection, b = F || i.noDeleteOnFetchRejection, m = d;
        if (this.#t[e] === d && (!b || !_ && m.__staleWhileFetching === undefined ? this.#v(t, "fetch") : S || (this.#t[e] = m.__staleWhileFetching)), F)
          return i.status && m.__staleWhileFetching !== undefined && (i.status.returnedStale = true), m.__staleWhileFetching;
        if (m.__returned === m)
          throw f;
      }, y = (f, _) => {
        let a = this.#x?.(t, n, h);
        o.signal.addEventListener("abort", () => {
          (!i.ignoreFetchAbort || i.allowStaleOnFetchAbort) && (f(undefined), i.allowStaleOnFetchAbort && (f = (S) => r(S, true)));
        }), a && a instanceof Promise ? a.then((S) => f(S === undefined ? undefined : S), _) : a !== undefined && f(a);
      };
      i.status && (i.status.fetchDispatched = true);
      let d = new Promise(y).then(r, c), p = Object.assign(d, { __abortController: o, __staleWhileFetching: n, __returned: undefined });
      return e === undefined ? (this.#O(t, p, { ...h.options, status: undefined }), e = this.#s.get(t)) : this.#t[e] = p, p;
    }
    #e(t) {
      if (!this.#U)
        return false;
      let e = t;
      return !!e && e instanceof Promise && e.hasOwnProperty("__staleWhileFetching") && e.__abortController instanceof AbortController;
    }
    fetch(t, e = {}) {
      let i = g.tracing.hasSubscribers, { status: s = C() ? {} : undefined } = e;
      e.status = s, s && e.context && (s.context = e.context);
      let n = this.#q(t, e);
      return s && i && (s.trace = true, g.tracing.tracePromise(() => n, s).catch(() => {})), n;
    }
    async#q(t, e = {}) {
      let { allowStale: i = this.allowStale, updateAgeOnGet: s = this.updateAgeOnGet, noDeleteOnStaleGet: n = this.noDeleteOnStaleGet, ttl: o = this.ttl, noDisposeOnSet: l = this.noDisposeOnSet, size: h = 0, sizeCalculation: r = this.sizeCalculation, noUpdateTTL: c = this.noUpdateTTL, noDeleteOnFetchRejection: w = this.noDeleteOnFetchRejection, allowStaleOnFetchRejection: y = this.allowStaleOnFetchRejection, ignoreFetchAbort: d = this.ignoreFetchAbort, allowStaleOnFetchAbort: p = this.allowStaleOnFetchAbort, context: f, forceRefresh: _ = false, status: a, signal: S } = e;
      if (a && (a.op = "fetch", a.key = t, _ && (a.forceRefresh = true), a.cache = this), !this.#U)
        return a && (a.fetch = "get"), this.#L(t, { allowStale: i, updateAgeOnGet: s, noDeleteOnStaleGet: n, status: a });
      let F = { allowStale: i, updateAgeOnGet: s, noDeleteOnStaleGet: n, ttl: o, noDisposeOnSet: l, size: h, sizeCalculation: r, noUpdateTTL: c, noDeleteOnFetchRejection: w, allowStaleOnFetchRejection: y, allowStaleOnFetchAbort: p, ignoreFetchAbort: d, status: a, signal: S }, b = this.#s.get(t);
      if (b === undefined) {
        a && (a.fetch = "miss");
        let m = this.#G(t, b, F, f);
        return m.__returned = m;
      } else {
        let m = this.#t[b];
        if (this.#e(m)) {
          let E = i && m.__staleWhileFetching !== undefined;
          return a && (a.fetch = "inflight", E && (a.returnedStale = true)), E ? m.__staleWhileFetching : m.__returned = m;
        }
        let A = this.#p(b);
        if (!_ && !A)
          return a && (a.fetch = "hit"), this.#M(b), s && this.#D(b), a && this.#E(a, b), m;
        let z = this.#G(t, b, F, f), v = z.__staleWhileFetching !== undefined && i;
        return a && (a.fetch = A ? "stale" : "refresh", v && A && (a.returnedStale = true)), v ? z.__staleWhileFetching : z.__returned = z;
      }
    }
    forceFetch(t, e = {}) {
      let i = g.tracing.hasSubscribers, { status: s = C() ? {} : undefined } = e;
      e.status = s, s && e.context && (s.context = e.context);
      let n = this.#K(t, e);
      return s && i && (s.trace = true, g.tracing.tracePromise(() => n, s).catch(() => {})), n;
    }
    async#K(t, e = {}) {
      let i = await this.#q(t, e);
      if (i === undefined)
        throw new Error("fetch() returned undefined");
      return i;
    }
    memo(t, e = {}) {
      let { status: i = g.metrics.hasSubscribers ? {} : undefined } = e;
      e.status = i, i && (i.op = "memo", i.key = t, e.context && (i.context = e.context), i.cache = this);
      let s = this.#Q(t, e);
      return i && (i.value = s), g.metrics.hasSubscribers && g.metrics.publish(i), s;
    }
    #Q(t, e = {}) {
      let i = this.#j;
      if (!i)
        throw new Error("no memoMethod provided to constructor");
      let { context: s, status: n, forceRefresh: o, ...l } = e;
      n && o && (n.forceRefresh = true);
      let h = this.#L(t, l), r = o || h === undefined;
      if (n && (n.memo = r ? "miss" : "hit", r || (n.value = h)), !r)
        return h;
      let c = i(t, h, { options: l, context: s });
      return n && (n.value = c), this.#O(t, c, l), c;
    }
    get(t, e = {}) {
      let { status: i = g.metrics.hasSubscribers ? {} : undefined } = e;
      e.status = i, i && (i.op = "get", i.key = t, i.cache = this);
      let s = this.#L(t, e);
      return i && (s !== undefined && (i.value = s), g.metrics.hasSubscribers && g.metrics.publish(i)), s;
    }
    #L(t, e = {}) {
      let { allowStale: i = this.allowStale, updateAgeOnGet: s = this.updateAgeOnGet, noDeleteOnStaleGet: n = this.noDeleteOnStaleGet, status: o } = e, l = this.#s.get(t);
      if (l === undefined) {
        o && (o.get = "miss");
        return;
      }
      let h = this.#t[l], r = this.#e(h);
      return o && this.#E(o, l), this.#p(l) ? r ? (o && (o.get = "stale-fetching"), i && h.__staleWhileFetching !== undefined ? (o && (o.returnedStale = true), h.__staleWhileFetching) : undefined) : (n || this.#v(t, "expire"), o && (o.get = "stale"), i ? (o && (o.returnedStale = true), h) : undefined) : (o && (o.get = r ? "fetching" : "hit"), this.#M(l), s && this.#D(l), r ? h.__staleWhileFetching : h);
    }
    #B(t, e) {
      this.#u[e] = t, this.#l[t] = e;
    }
    #M(t) {
      t !== this.#h && (t === this.#a ? this.#a = this.#l[t] : this.#B(this.#u[t], this.#l[t]), this.#B(this.#h, t), this.#h = t);
    }
    delete(t) {
      return this.#v(t, "delete");
    }
    #v(t, e) {
      g.metrics.hasSubscribers && g.metrics.publish({ op: "delete", delete: e, key: t, cache: this });
      let i = false;
      if (this.#n !== 0) {
        let s = this.#s.get(t);
        if (s !== undefined)
          if (this.#g?.[s] && (clearTimeout(this.#g[s]), this.#g[s] = undefined), i = true, this.#n === 1)
            this.#$(e);
          else {
            this.#C(s);
            let n = this.#t[s];
            if (this.#e(n) ? n.__abortController.abort(new Error("deleted")) : (this.#T || this.#f) && (this.#T && this.#m?.(n, t, e), this.#f && this.#r?.push([n, t, e])), this.#s.delete(t), this.#i[s] = undefined, this.#t[s] = undefined, s === this.#h)
              this.#h = this.#u[s];
            else if (s === this.#a)
              this.#a = this.#l[s];
            else {
              let o = this.#u[s];
              this.#l[o] = this.#l[s];
              let l = this.#l[s];
              this.#u[l] = this.#u[s];
            }
            this.#n--, this.#_.push(s);
          }
      }
      if (this.#f && this.#r?.length) {
        let s = this.#r, n;
        for (;n = s?.shift(); )
          this.#S?.(...n);
      }
      return i;
    }
    clear() {
      return this.#$("delete");
    }
    #$(t) {
      for (let e of this.#z({ allowStale: true })) {
        let i = this.#t[e];
        if (this.#e(i))
          i.__abortController.abort(new Error("deleted"));
        else {
          let s = this.#i[e];
          this.#T && this.#m?.(i, s, t), this.#f && this.#r?.push([i, s, t]);
        }
      }
      if (this.#s.clear(), this.#t.fill(undefined), this.#i.fill(undefined), this.#d && this.#F) {
        this.#d.fill(0), this.#F.fill(0);
        for (let e of this.#g ?? [])
          e !== undefined && clearTimeout(e);
        this.#g?.fill(undefined);
      }
      if (this.#y && this.#y.fill(0), this.#a = 0, this.#h = 0, this.#_.length = 0, this.#b = 0, this.#n = 0, this.#f && this.#r) {
        let e = this.#r, i;
        for (;i = e?.shift(); )
          this.#S?.(...i);
      }
    }
  };
  exports.LRUCache = M;
});

// ../../../../hosted-git-info@10.1.1/node_modules/hosted-git-info/lib/hosts.js
var require_hosts = __commonJS(function(exports, module) {
  var maybeJoin = (...args) => args.every((arg) => arg) ? args.join("") : "";
  var maybeEncode = (arg) => arg ? encodeURIComponent(arg) : "";
  var formatHashFragment = (f) => f.toLowerCase().replace(/^\W+/g, "").replace(/(?<!\W)\W+$/, "").replace(/\//g, "").replace(/\W+/g, "-");
  var defaults = {
    sshtemplate: ({ domain, user, project, committish }) => `git@${domain}:${user}/${project}.git${maybeJoin("#", committish)}`,
    sshurltemplate: ({ domain, user, project, committish }) => `git+ssh://git@${domain}/${user}/${project}.git${maybeJoin("#", committish)}`,
    edittemplate: ({ domain, user, project, committish, editpath, path }) => `https://${domain}/${user}/${project}${maybeJoin("/", editpath, "/", maybeEncode(committish || "HEAD"), "/", path)}`,
    browsetemplate: ({ domain, user, project, committish, treepath }) => `https://${domain}/${user}/${project}${maybeJoin("/", treepath, "/", maybeEncode(committish))}`,
    browsetreetemplate: ({ domain, user, project, committish, treepath, path, fragment, hashformat }) => `https://${domain}/${user}/${project}/${treepath}/${maybeEncode(committish || "HEAD")}/${path}${maybeJoin("#", hashformat(fragment || ""))}`,
    browseblobtemplate: ({ domain, user, project, committish, blobpath, path, fragment, hashformat }) => `https://${domain}/${user}/${project}/${blobpath}/${maybeEncode(committish || "HEAD")}/${path}${maybeJoin("#", hashformat(fragment || ""))}`,
    docstemplate: ({ domain, user, project, treepath, committish }) => `https://${domain}/${user}/${project}${maybeJoin("/", treepath, "/", maybeEncode(committish))}#readme`,
    httpstemplate: ({ auth, domain, user, project, committish }) => `git+https://${maybeJoin(auth, "@")}${domain}/${user}/${project}.git${maybeJoin("#", committish)}`,
    filetemplate: ({ domain, user, project, committish, path }) => `https://${domain}/${user}/${project}/raw/${maybeEncode(committish || "HEAD")}/${path}`,
    shortcuttemplate: ({ type, user, project, committish }) => `${type}:${user}/${project}${maybeJoin("#", committish)}`,
    pathtemplate: ({ user, project, committish }) => `${user}/${project}${maybeJoin("#", committish)}`,
    bugstemplate: ({ domain, user, project }) => `https://${domain}/${user}/${project}/issues`,
    hashformat: formatHashFragment
  };
  var hosts = {};
  hosts.github = {
    protocols: ["git:", "http:", "git+ssh:", "git+https:", "ssh:", "https:"],
    domain: "github.com",
    treepath: "tree",
    blobpath: "blob",
    editpath: "edit",
    filetemplate: ({ auth, user, project, committish, path }) => `https://${maybeJoin(auth, "@")}raw.githubusercontent.com/${user}/${project}/${maybeEncode(committish || "HEAD")}/${path}`,
    gittemplate: ({ auth, domain, user, project, committish }) => `git://${maybeJoin(auth, "@")}${domain}/${user}/${project}.git${maybeJoin("#", committish)}`,
    tarballtemplate: ({ domain, user, project, committish }) => `https://codeload.${domain}/${user}/${project}/tar.gz/${maybeEncode(committish || "HEAD")}`,
    extract: (url) => {
      let [, user, project, type, committish] = url.pathname.split("/", 5);
      if (type && type !== "tree") {
        return;
      }
      if (!type) {
        committish = url.hash.slice(1);
      }
      if (project && project.endsWith(".git")) {
        project = project.slice(0, -4);
      }
      if (!user || !project) {
        return;
      }
      return { user, project, committish };
    }
  };
  hosts.bitbucket = {
    protocols: ["git+ssh:", "git+https:", "ssh:", "https:"],
    domain: "bitbucket.org",
    treepath: "src",
    blobpath: "src",
    editpath: "?mode=edit",
    edittemplate: ({ domain, user, project, committish, treepath, path, editpath }) => `https://${domain}/${user}/${project}${maybeJoin("/", treepath, "/", maybeEncode(committish || "HEAD"), "/", path, editpath)}`,
    tarballtemplate: ({ domain, user, project, committish }) => `https://${domain}/${user}/${project}/get/${maybeEncode(committish || "HEAD")}.tar.gz`,
    extract: (url) => {
      let [, user, project, aux] = url.pathname.split("/", 4);
      if (["get"].includes(aux)) {
        return;
      }
      if (project && project.endsWith(".git")) {
        project = project.slice(0, -4);
      }
      if (!user || !project) {
        return;
      }
      return { user, project, committish: url.hash.slice(1) };
    }
  };
  hosts.gitlab = {
    protocols: ["git+ssh:", "git+https:", "ssh:", "https:"],
    domain: "gitlab.com",
    treepath: "tree",
    blobpath: "tree",
    editpath: "-/edit",
    tarballtemplate: ({ domain, user, project, committish }) => `https://${domain}/api/v4/projects/${maybeEncode(user + "/" + project)}/repository/archive.tar.gz?sha=${maybeEncode(committish || "HEAD")}`,
    extract: (url) => {
      const path = url.pathname.slice(1);
      if (path.includes("/-/") || path.includes("/archive.tar.gz")) {
        return;
      }
      const segments = path.split("/");
      let project = segments.pop();
      if (project.endsWith(".git")) {
        project = project.slice(0, -4);
      }
      const user = segments.join("/");
      if (!user || !project) {
        return;
      }
      return { user, project, committish: url.hash.slice(1) };
    }
  };
  hosts.gist = {
    protocols: ["git:", "git+ssh:", "git+https:", "ssh:", "https:"],
    domain: "gist.github.com",
    editpath: "edit",
    sshtemplate: ({ domain, project, committish }) => `git@${domain}:${project}.git${maybeJoin("#", committish)}`,
    sshurltemplate: ({ domain, project, committish }) => `git+ssh://git@${domain}/${project}.git${maybeJoin("#", committish)}`,
    edittemplate: ({ domain, user, project, committish, editpath }) => `https://${domain}/${user}/${project}${maybeJoin("/", maybeEncode(committish))}/${editpath}`,
    browsetemplate: ({ domain, project, committish }) => `https://${domain}/${project}${maybeJoin("/", maybeEncode(committish))}`,
    browsetreetemplate: ({ domain, project, committish, path, hashformat }) => `https://${domain}/${project}${maybeJoin("/", maybeEncode(committish))}${maybeJoin("#", hashformat(path))}`,
    browseblobtemplate: ({ domain, project, committish, path, hashformat }) => `https://${domain}/${project}${maybeJoin("/", maybeEncode(committish))}${maybeJoin("#", hashformat(path))}`,
    docstemplate: ({ domain, project, committish }) => `https://${domain}/${project}${maybeJoin("/", maybeEncode(committish))}`,
    httpstemplate: ({ domain, project, committish }) => `git+https://${domain}/${project}.git${maybeJoin("#", committish)}`,
    filetemplate: ({ user, project, committish, path }) => `https://gist.githubusercontent.com/${user}/${project}/raw${maybeJoin("/", maybeEncode(committish))}/${path}`,
    shortcuttemplate: ({ type, project, committish }) => `${type}:${project}${maybeJoin("#", committish)}`,
    pathtemplate: ({ project, committish }) => `${project}${maybeJoin("#", committish)}`,
    bugstemplate: ({ domain, project }) => `https://${domain}/${project}`,
    gittemplate: ({ domain, project, committish }) => `git://${domain}/${project}.git${maybeJoin("#", committish)}`,
    tarballtemplate: ({ project, committish }) => `https://codeload.github.com/gist/${project}/tar.gz/${maybeEncode(committish || "HEAD")}`,
    extract: (url) => {
      let [, user, project, aux] = url.pathname.split("/", 4);
      if (aux === "raw") {
        return;
      }
      if (!project) {
        if (!user) {
          return;
        }
        project = user;
        user = null;
      }
      if (project.endsWith(".git")) {
        project = project.slice(0, -4);
      }
      return { user, project, committish: url.hash.slice(1) };
    },
    hashformat: function(fragment) {
      return fragment && "file-" + formatHashFragment(fragment);
    }
  };
  hosts.sourcehut = {
    protocols: ["git+ssh:", "https:"],
    domain: "git.sr.ht",
    treepath: "tree",
    blobpath: "tree",
    filetemplate: ({ domain, user, project, committish, path }) => `https://${domain}/${user}/${project}/blob/${maybeEncode(committish) || "HEAD"}/${path}`,
    httpstemplate: ({ domain, user, project, committish }) => `https://${domain}/${user}/${project}${maybeJoin("#", committish)}`,
    tarballtemplate: ({ domain, user, project, committish }) => `https://${domain}/${user}/${project}/archive/${maybeEncode(committish) || "HEAD"}.tar.gz`,
    bugstemplate: () => null,
    extract: (url) => {
      let [, user, project, aux] = url.pathname.split("/", 4);
      if (["archive"].includes(aux)) {
        return;
      }
      if (project && project.endsWith(".git")) {
        project = project.slice(0, -4);
      }
      if (!user || !project) {
        return;
      }
      return { user, project, committish: url.hash.slice(1) };
    }
  };
  for (const [name, host] of Object.entries(hosts)) {
    hosts[name] = Object.assign({}, defaults, host);
  }
  module.exports = hosts;
});

// ../../../../hosted-git-info@10.1.1/node_modules/hosted-git-info/lib/parse-url.js
var require_parse_url = __commonJS(function(exports, module) {
  var lastIndexOfBefore = (str, char, beforeChar) => {
    const startPosition = str.indexOf(beforeChar);
    return str.lastIndexOf(char, startPosition > -1 ? startPosition : Infinity);
  };
  var safeUrl = (u) => {
    try {
      return new URL(u);
    } catch {}
  };
  var correctProtocol = (arg, protocols) => {
    const firstColon = arg.indexOf(":");
    const proto = arg.slice(0, firstColon + 1);
    if (Object.prototype.hasOwnProperty.call(protocols, proto)) {
      return arg;
    }
    if (arg.substr(firstColon, 3) === "://") {
      return arg;
    }
    const firstAt = arg.indexOf("@");
    if (firstAt > -1) {
      if (firstAt > firstColon) {
        return `git+ssh://${arg}`;
      } else {
        return arg;
      }
    }
    return `${arg.slice(0, firstColon + 1)}//${arg.slice(firstColon + 1)}`;
  };
  var correctUrl = (giturl) => {
    const firstAt = lastIndexOfBefore(giturl, "@", "#");
    const lastColonBeforeHash = lastIndexOfBefore(giturl, ":", "#");
    if (lastColonBeforeHash > firstAt) {
      giturl = giturl.slice(0, lastColonBeforeHash) + "/" + giturl.slice(lastColonBeforeHash + 1);
    }
    if (lastIndexOfBefore(giturl, ":", "#") === -1 && giturl.indexOf("//") === -1) {
      giturl = `git+ssh://${giturl}`;
    }
    return giturl;
  };
  module.exports = (giturl, protocols) => {
    const withProtocol = protocols ? correctProtocol(giturl, protocols) : giturl;
    return safeUrl(withProtocol) || safeUrl(correctUrl(withProtocol));
  };
});

// ../../../../hosted-git-info@10.1.1/node_modules/hosted-git-info/lib/from-url.js
var require_from_url = __commonJS(function(exports, module) {
  var parseUrl = require_parse_url();
  var isGitHubShorthand = (arg) => {
    const firstHash = arg.indexOf("#");
    const firstSlash = arg.indexOf("/");
    const secondSlash = arg.indexOf("/", firstSlash + 1);
    const firstColon = arg.indexOf(":");
    const firstSpace = /\s/.exec(arg);
    const firstAt = arg.indexOf("@");
    const spaceOnlyAfterHash = !firstSpace || firstHash > -1 && firstSpace.index > firstHash;
    const atOnlyAfterHash = firstAt === -1 || firstHash > -1 && firstAt > firstHash;
    const colonOnlyAfterHash = firstColon === -1 || firstHash > -1 && firstColon > firstHash;
    const secondSlashOnlyAfterHash = secondSlash === -1 || firstHash > -1 && secondSlash > firstHash;
    const hasSlash = firstSlash > 0;
    const doesNotEndWithSlash = firstHash > -1 ? arg[firstHash - 1] !== "/" : !arg.endsWith("/");
    const doesNotStartWithDot = !arg.startsWith(".");
    return spaceOnlyAfterHash && hasSlash && doesNotEndWithSlash && doesNotStartWithDot && atOnlyAfterHash && colonOnlyAfterHash && secondSlashOnlyAfterHash;
  };
  module.exports = (giturl, opts, { gitHosts, protocols }) => {
    if (!giturl) {
      return;
    }
    const correctedUrl = isGitHubShorthand(giturl) ? `github:${giturl}` : giturl;
    const parsed = parseUrl(correctedUrl, protocols);
    if (!parsed) {
      return;
    }
    const gitHostShortcut = gitHosts.byShortcut[parsed.protocol];
    const gitHostDomain = gitHosts.byDomain[parsed.hostname.startsWith("www.") ? parsed.hostname.slice(4) : parsed.hostname];
    const gitHostName = gitHostShortcut || gitHostDomain;
    if (!gitHostName) {
      return;
    }
    const gitHostInfo = gitHosts[gitHostShortcut || gitHostDomain];
    let auth = null;
    if (protocols[parsed.protocol]?.auth && (parsed.username || parsed.password)) {
      auth = `${parsed.username}${parsed.password ? ":" + parsed.password : ""}`;
    }
    let committish = null;
    let user = null;
    let project = null;
    let defaultRepresentation = null;
    try {
      if (gitHostShortcut) {
        let pathname = parsed.pathname.startsWith("/") ? parsed.pathname.slice(1) : parsed.pathname;
        const firstAt = pathname.indexOf("@");
        if (firstAt > -1) {
          pathname = pathname.slice(firstAt + 1);
        }
        const lastSlash = pathname.lastIndexOf("/");
        if (lastSlash > -1) {
          user = decodeURIComponent(pathname.slice(0, lastSlash));
          if (!user) {
            user = null;
          }
          project = decodeURIComponent(pathname.slice(lastSlash + 1));
        } else {
          project = decodeURIComponent(pathname);
        }
        if (project.endsWith(".git")) {
          project = project.slice(0, -4);
        }
        if (parsed.hash) {
          committish = decodeURIComponent(parsed.hash.slice(1));
        }
        defaultRepresentation = "shortcut";
      } else {
        if (!gitHostInfo.protocols.includes(parsed.protocol)) {
          return;
        }
        const segments = gitHostInfo.extract(parsed);
        if (!segments) {
          return;
        }
        user = segments.user && decodeURIComponent(segments.user);
        project = decodeURIComponent(segments.project);
        committish = decodeURIComponent(segments.committish);
        defaultRepresentation = protocols[parsed.protocol]?.name || parsed.protocol.slice(0, -1);
      }
    } catch (err) {
      if (err instanceof URIError) {
        return;
      } else {
        throw err;
      }
    }
    return [gitHostName, user, auth, project, committish, defaultRepresentation, opts];
  };
});

// ../../../../hosted-git-info@10.1.1/node_modules/hosted-git-info/lib/index.js
var require_lib = __commonJS(function(exports, module) {
  var { LRUCache } = require_index_min();
  var hosts = require_hosts();
  var fromUrl = require_from_url();
  var parseUrl = require_parse_url();
  var cache = new LRUCache({ max: 1000 });
  function unknownHostedUrl(url) {
    try {
      const {
        protocol,
        hostname,
        pathname
      } = new URL(url);
      if (!hostname) {
        return null;
      }
      const proto = /(?:git\+)http:$/.test(protocol) ? "http:" : "https:";
      const path = pathname.replace(/\.git$/, "");
      return `${proto}//${hostname}${path}`;
    } catch {
      return null;
    }
  }

  class GitHost {
    constructor(type, user, auth, project, committish, defaultRepresentation, opts = {}) {
      Object.assign(this, GitHost.#gitHosts[type], {
        type,
        user,
        auth,
        project,
        committish,
        default: defaultRepresentation,
        opts
      });
    }
    static #gitHosts = { byShortcut: {}, byDomain: {} };
    static #protocols = {
      "git+ssh:": { name: "sshurl" },
      "ssh:": { name: "sshurl" },
      "git+https:": { name: "https", auth: true },
      "git:": { auth: true },
      "http:": { auth: true },
      "https:": { auth: true },
      "git+http:": { auth: true }
    };
    static addHost(name, host) {
      GitHost.#gitHosts[name] = host;
      GitHost.#gitHosts.byDomain[host.domain] = name;
      GitHost.#gitHosts.byShortcut[`${name}:`] = name;
      GitHost.#protocols[`${name}:`] = { name };
    }
    static fromUrl(giturl, opts) {
      if (typeof giturl !== "string") {
        return;
      }
      const key = giturl + JSON.stringify(opts || {});
      if (!cache.has(key)) {
        const hostArgs = fromUrl(giturl, opts, {
          gitHosts: GitHost.#gitHosts,
          protocols: GitHost.#protocols
        });
        cache.set(key, hostArgs ? new GitHost(...hostArgs) : undefined);
      }
      return cache.get(key);
    }
    static fromManifest(manifest, opts = {}) {
      if (!manifest || typeof manifest !== "object") {
        return;
      }
      const r = manifest.repository;
      const rurl = r && (typeof r === "string" ? r : typeof r === "object" && typeof r.url === "string" ? r.url : null);
      if (!rurl) {
        throw new Error("no repository");
      }
      const info = rurl && GitHost.fromUrl(rurl.replace(/^git\+/, ""), opts) || null;
      if (info) {
        return info;
      }
      const unk = unknownHostedUrl(rurl);
      return GitHost.fromUrl(unk, opts) || unk;
    }
    static parseUrl(url) {
      return parseUrl(url);
    }
    #fill(template, opts) {
      if (typeof template !== "function") {
        return null;
      }
      const options = { ...this, ...this.opts, ...opts };
      if (!options.path) {
        options.path = "";
      }
      if (options.path.startsWith("/")) {
        options.path = options.path.slice(1);
      }
      if (options.noCommittish) {
        options.committish = null;
      }
      const result = template(options);
      return options.noGitPlus && result.startsWith("git+") ? result.slice(4) : result;
    }
    hash() {
      return this.committish ? `#${this.committish}` : "";
    }
    ssh(opts) {
      return this.#fill(this.sshtemplate, opts);
    }
    sshurl(opts) {
      return this.#fill(this.sshurltemplate, opts);
    }
    browse(path, ...args) {
      if (typeof path !== "string") {
        return this.#fill(this.browsetemplate, path);
      }
      if (typeof args[0] !== "string") {
        return this.#fill(this.browsetreetemplate, { ...args[0], path });
      }
      return this.#fill(this.browsetreetemplate, { ...args[1], fragment: args[0], path });
    }
    browseFile(path, ...args) {
      if (typeof args[0] !== "string") {
        return this.#fill(this.browseblobtemplate, { ...args[0], path });
      }
      return this.#fill(this.browseblobtemplate, { ...args[1], fragment: args[0], path });
    }
    docs(opts) {
      return this.#fill(this.docstemplate, opts);
    }
    bugs(opts) {
      return this.#fill(this.bugstemplate, opts);
    }
    https(opts) {
      return this.#fill(this.httpstemplate, opts);
    }
    git(opts) {
      return this.#fill(this.gittemplate, opts);
    }
    shortcut(opts) {
      return this.#fill(this.shortcuttemplate, opts);
    }
    path(opts) {
      return this.#fill(this.pathtemplate, opts);
    }
    tarball(opts) {
      return this.#fill(this.tarballtemplate, { ...opts, noCommittish: false });
    }
    file(path, opts) {
      return this.#fill(this.filetemplate, { ...opts, path });
    }
    edit(path, opts) {
      return this.#fill(this.edittemplate, { ...opts, path });
    }
    getDefaultRepresentation() {
      return this.default;
    }
    toString(opts) {
      if (this.default && typeof this[this.default] === "function") {
        return this[this.default](opts);
      }
      return this.sshurl(opts);
    }
  }
  for (const [name, host] of Object.entries(hosts)) {
    GitHost.addHost(name, host);
  }
  module.exports = GitHost;
});

// ../../../../ignore@7.0.6/node_modules/ignore/index.js
var require_ignore = __commonJS(function(exports, module) {
  function makeArray(subject) {
    return Array.isArray(subject) ? subject : [subject];
  }
  var UNDEFINED = undefined;
  var EMPTY = "";
  var SPACE = " ";
  var ESCAPE = "\\";
  var REGEX_TEST_BLANK_LINE = /^\s+$/;
  var REGEX_INVALID_TRAILING_BACKSLASH = /(?:[^\\]|^)\\$/;
  var REGEX_REPLACE_LEADING_EXCAPED_EXCLAMATION = /^\\!/;
  var REGEX_REPLACE_LEADING_EXCAPED_HASH = /^\\#/;
  var REGEX_SPLITALL_CRLF = /\r?\n/g;
  var REGEX_TEST_INVALID_PATH = /^\.{0,2}\/|^\.{1,2}$/;
  var REGEX_TEST_TRAILING_SLASH = /\/$/;
  var SLASH = "/";
  var TMP_KEY_IGNORE = "node-ignore";
  if (typeof Symbol !== "undefined") {
    TMP_KEY_IGNORE = Symbol.for("node-ignore");
  }
  var KEY_IGNORE = TMP_KEY_IGNORE;
  var define = (object, key, value) => {
    Object.defineProperty(object, key, { value });
    return value;
  };
  var REGEX_REGEXP_RANGE = /([0-z])-([0-z])/g;
  var RETURN_FALSE = () => false;
  var sanitizeRange = (range) => range.replace(REGEX_REGEXP_RANGE, (match, from, to) => from.charCodeAt(0) <= to.charCodeAt(0) ? match : EMPTY);
  var negateRange = (range) => range.startsWith("!") || range.startsWith("\\^") ? `^${range.slice(range[0] === "!" ? 1 : 2)}` : range;
  var cleanRangeBackSlash = (slashes) => {
    const { length } = slashes;
    return slashes.slice(0, length - length % 2);
  };
  var REPLACERS = [
    [
      /^\uFEFF/,
      () => EMPTY
    ],
    [
      /((?:\\\\)*?)(\\?\s+)$/,
      (_, m1, m2) => m1 + (m2.indexOf("\\") === 0 ? SPACE : EMPTY)
    ],
    [
      /(\\+?)\s/g,
      (_, m1) => {
        const { length } = m1;
        return m1.slice(0, length - length % 2) + SPACE;
      }
    ],
    [
      /[\\$.|*+(){^]/g,
      (match) => `\\${match}`
    ],
    [
      /(?!\\)\?/g,
      () => "[^/]"
    ],
    [
      /^\//,
      () => "^"
    ],
    [
      /\//g,
      () => "\\/"
    ],
    [
      /^\^*(?:\\\*\\\*\\\/)+/,
      () => "^(?:.*\\/)?"
    ],
    [
      /^(?=[^^])/,
      function startingReplacer() {
        return !/\/(?!$)/.test(this) ? "(?:^|\\/)" : "^";
      }
    ],
    [
      /\\\/\\\*\\\*(?=\\\/|$)/g,
      (_, index, str) => index + 6 < str.length ? "(?:\\/[^\\/]+)*" : "\\/.+"
    ],
    [
      /(^|[^\\]+)(\\\*)+(?=.+)/g,
      (_, p1, p2) => {
        const unescaped = p2.replace(/\\\*/g, "[^\\/]*");
        return p1 + unescaped;
      }
    ],
    [
      /\\\\\\(?=[$.|*+(){^])/g,
      () => ESCAPE
    ],
    [
      /\\\\/g,
      () => ESCAPE
    ],
    [
      /(\\)?\[([^\]/]*?)(\\*)($|\])/g,
      (match, leadEscape, range, endEscape, close) => leadEscape === ESCAPE ? `\\[${range}${cleanRangeBackSlash(endEscape)}${close}` : close === "]" ? endEscape.length % 2 === 0 ? `[${negateRange(sanitizeRange(range))}${endEscape}]` : "[]" : "[]"
    ],
    [
      /(?:[^*])$/,
      (match) => /\/$/.test(match) ? `${match}$` : `${match}(?=$|\\/$)`
    ]
  ];
  var REGEX_REPLACE_TRAILING_WILDCARD = /(^|\\\/)?\\\*$/;
  var MODE_IGNORE = "regex";
  var MODE_CHECK_IGNORE = "checkRegex";
  var UNDERSCORE = "_";
  var TRAILING_WILD_CARD_REPLACERS = {
    [MODE_IGNORE](_, p1) {
      const prefix = p1 ? `${p1}[^/]+` : "[^/]*";
      return `${prefix}(?=$|\\/$)`;
    },
    [MODE_CHECK_IGNORE](_, p1) {
      const prefix = p1 ? `${p1}[^/]*` : "[^/]*";
      return `${prefix}(?=$|\\/$)`;
    }
  };
  var makeRegexPrefix = (pattern) => REPLACERS.reduce((prev, [matcher, replacer]) => prev.replace(matcher, replacer.bind(pattern)), pattern);
  var isString = (subject) => typeof subject === "string";
  var checkPattern = (pattern) => pattern && isString(pattern) && !REGEX_TEST_BLANK_LINE.test(pattern) && !REGEX_INVALID_TRAILING_BACKSLASH.test(pattern) && pattern.indexOf("#") !== 0;
  var splitPattern = (pattern) => pattern.split(REGEX_SPLITALL_CRLF).filter(Boolean);

  class IgnoreRule {
    constructor(pattern, mark, body, ignoreCase, negative, prefix) {
      this.pattern = pattern;
      this.mark = mark;
      this.negative = negative;
      define(this, "body", body);
      define(this, "ignoreCase", ignoreCase);
      define(this, "regexPrefix", prefix);
    }
    get regex() {
      const key = UNDERSCORE + MODE_IGNORE;
      if (this[key]) {
        return this[key];
      }
      return this._make(MODE_IGNORE, key);
    }
    get checkRegex() {
      const key = UNDERSCORE + MODE_CHECK_IGNORE;
      if (this[key]) {
        return this[key];
      }
      return this._make(MODE_CHECK_IGNORE, key);
    }
    _make(mode, key) {
      const str = this.regexPrefix.replace(REGEX_REPLACE_TRAILING_WILDCARD, TRAILING_WILD_CARD_REPLACERS[mode]);
      const regex = this.ignoreCase ? new RegExp(str, "i") : new RegExp(str);
      return define(this, key, regex);
    }
  }
  var createRule = ({
    pattern,
    mark
  }, ignoreCase) => {
    let negative = false;
    let body = pattern;
    if (body.indexOf("!") === 0) {
      negative = true;
      body = body.substr(1);
    }
    body = body.replace(REGEX_REPLACE_LEADING_EXCAPED_EXCLAMATION, "!").replace(REGEX_REPLACE_LEADING_EXCAPED_HASH, "#");
    const regexPrefix = makeRegexPrefix(body);
    return new IgnoreRule(pattern, mark, body, ignoreCase, negative, regexPrefix);
  };

  class RuleManager {
    constructor(ignoreCase) {
      this._ignoreCase = ignoreCase;
      this._rules = [];
    }
    _add(pattern) {
      if (pattern && pattern[KEY_IGNORE]) {
        this._rules = this._rules.concat(pattern._rules._rules);
        this._added = true;
        return;
      }
      if (isString(pattern)) {
        pattern = {
          pattern
        };
      }
      if (checkPattern(pattern.pattern)) {
        const rule = createRule(pattern, this._ignoreCase);
        this._added = true;
        this._rules.push(rule);
      }
    }
    add(pattern) {
      this._added = false;
      makeArray(isString(pattern) ? splitPattern(pattern) : pattern).forEach(this._add, this);
      return this._added;
    }
    test(path, checkUnignored, mode) {
      let ignored = false;
      let unignored = false;
      let matchedRule;
      this._rules.forEach((rule) => {
        const { negative } = rule;
        if (unignored === negative && ignored !== unignored || negative && !ignored && !unignored && !checkUnignored) {
          return;
        }
        const matched = rule[mode].test(path);
        if (!matched) {
          return;
        }
        ignored = !negative;
        unignored = negative;
        matchedRule = negative ? UNDEFINED : rule;
      });
      const ret = {
        ignored,
        unignored
      };
      if (matchedRule) {
        ret.rule = matchedRule;
      }
      return ret;
    }
  }
  var throwError = (message, Ctor) => {
    throw new Ctor(message);
  };
  var checkPath = (path, originalPath, doThrow) => {
    if (!isString(path)) {
      return doThrow(`path must be a string, but got \`${originalPath}\``, TypeError);
    }
    if (!path) {
      return doThrow(`path must not be empty`, TypeError);
    }
    if (checkPath.isNotRelative(path)) {
      const r = "`path.relative()`d";
      return doThrow(`path should be a ${r} string, but got "${originalPath}"`, RangeError);
    }
    return true;
  };
  var isNotRelative = (path) => REGEX_TEST_INVALID_PATH.test(path);
  checkPath.isNotRelative = isNotRelative;
  checkPath.convert = (p) => p;

  class Ignore {
    constructor({
      ignorecase = true,
      ignoreCase = ignorecase,
      allowRelativePaths = false
    } = {}) {
      define(this, KEY_IGNORE, true);
      this._rules = new RuleManager(ignoreCase);
      this._strictPathCheck = !allowRelativePaths;
      this._initCache();
    }
    _initCache() {
      this._ignoreCache = Object.create(null);
      this._testCache = Object.create(null);
    }
    add(pattern) {
      if (this._rules.add(pattern)) {
        this._initCache();
      }
      return this;
    }
    addPattern(pattern) {
      return this.add(pattern);
    }
    _test(originalPath, cache, checkUnignored, slices) {
      const path = originalPath && checkPath.convert(originalPath);
      checkPath(path, originalPath, this._strictPathCheck ? throwError : RETURN_FALSE);
      return this._t(path, cache, checkUnignored, slices);
    }
    checkIgnore(path) {
      if (!REGEX_TEST_TRAILING_SLASH.test(path)) {
        return this.test(path);
      }
      const slices = path.split(SLASH).filter(Boolean);
      slices.pop();
      if (slices.length) {
        const parent = this._t(slices.join(SLASH) + SLASH, this._testCache, true, slices);
        if (parent.ignored) {
          return parent;
        }
      }
      return this._rules.test(path, false, MODE_CHECK_IGNORE);
    }
    _t(path, cache, checkUnignored, slices) {
      if (path in cache) {
        return cache[path];
      }
      if (!slices) {
        slices = path.split(SLASH).filter(Boolean);
      }
      slices.pop();
      if (!slices.length) {
        return cache[path] = this._rules.test(path, checkUnignored, MODE_IGNORE);
      }
      const parent = this._t(slices.join(SLASH) + SLASH, cache, checkUnignored, slices);
      return cache[path] = parent.ignored ? parent : this._rules.test(path, checkUnignored, MODE_IGNORE);
    }
    ignores(path) {
      return this._test(path, this._ignoreCache, false).ignored;
    }
    createFilter() {
      return (path) => !this.ignores(path);
    }
    filter(paths) {
      return makeArray(paths).filter(this.createFilter());
    }
    test(path) {
      return this._test(path, this._testCache, true);
    }
  }
  var factory = (options) => new Ignore(options);
  var isPathValid = (path) => checkPath(path && checkPath.convert(path), path, RETURN_FALSE);
  var setupWindows = () => {
    const makePosix = (str) => /^\\\\\?\\/.test(str) || /["<>|\u0000-\u001F]+/u.test(str) ? str : str.replace(/\\/g, "/");
    checkPath.convert = makePosix;
    const REGEX_TEST_WINDOWS_PATH_ABSOLUTE = /^[a-z]:\//i;
    checkPath.isNotRelative = (path) => REGEX_TEST_WINDOWS_PATH_ABSOLUTE.test(path) || isNotRelative(path);
  };
  if (typeof process !== "undefined" && process.platform === "win32") {
    setupWindows();
  }
  module.exports = factory;
  factory.default = factory;
  module.exports.isPathValid = isPathValid;
  define(module.exports, Symbol.for("setupWindows"), setupWindows);
});

// ../../../../commander@12.1.0/node_modules/commander/index.js
var exports_commander = {};
__exportCjs(exports_commander, {
  program: () => $program,
  createCommand: () => $createCommand,
  createOption: () => $createOption,
  createArgument: () => $createArgument,
  Command: () => $Command,
  Option: () => $Option,
  Argument: () => $Argument,
  Help: () => $Help,
  CommanderError: () => $CommanderError,
  InvalidArgumentError: () => $InvalidArgumentError,
  InvalidOptionArgumentError: () => $InvalidOptionArgumentError
}, {
  program: (value) => $program = value,
  createCommand: (value) => $createCommand = value,
  createOption: (value) => $createOption = value,
  createArgument: (value) => $createArgument = value,
  Command: (value) => $Command = value,
  Option: (value) => $Option = value,
  Argument: (value) => $Argument = value,
  Help: (value) => $Help = value,
  CommanderError: (value) => $CommanderError = value,
  InvalidArgumentError: (value) => $InvalidArgumentError = value,
  InvalidOptionArgumentError: (value) => $InvalidOptionArgumentError = value
});
// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/exit.js
var EXIT = {
  ok: 0,
  error: 1,
  usage: 2
};

// ../../../../@osdlc+result@0.1.0/node_modules/@osdlc/result/dist/index.js
function ok(value) {
  return { ok: true, value };
}
function err(error) {
  return { ok: false, error };
}
class FailureError extends Error {
  failure;
  constructor(failure) {
    super(failure.message, failure.cause === undefined ? undefined : { cause: failure.cause });
    this.name = "FailureError";
    this.failure = failure;
  }
}
function isFailure(x) {
  return typeof x === "object" && x !== null && typeof x.kind === "string" && typeof x.message === "string";
}
function describe(failure) {
  return failure.hint === undefined || failure.hint === "" ? failure.message : `${failure.message} ${failure.hint}`;
}

// ../../../../@osdlc+ux@0.1.1/node_modules/@osdlc/ux/dist/detect.js
var COLOR_LEVELS = Object.freeze([
  "none",
  "ansi16",
  "ansi256",
  "truecolor"
]);
var TRUECOLOR_PROGRAMS = new Set(["iTerm.app", "WezTerm", "ghostty"]);
function terminalLevel(env) {
  const colorterm = (env["COLORTERM"] ?? "").toLowerCase();
  const term = (env["TERM"] ?? "").toLowerCase();
  if (colorterm === "truecolor" || colorterm === "24bit")
    return "truecolor";
  if (term.endsWith("-direct") || term.includes("truecolor"))
    return "truecolor";
  if (env["WT_SESSION"] !== undefined)
    return "truecolor";
  if (TRUECOLOR_PROGRAMS.has(env["TERM_PROGRAM"] ?? ""))
    return "truecolor";
  if (term.includes("256color"))
    return "ansi256";
  return "ansi16";
}
function forcedLevel(value, env) {
  if (value === "false")
    return "none";
  if (value === "" || value === "true")
    return "ansi16";
  if (!/^\d+$/.test(value))
    return terminalLevel(env);
  const n = Number(value);
  if (n === 0)
    return "none";
  if (n === 1)
    return "ansi16";
  if (n === 2)
    return "ansi256";
  return "truecolor";
}
function detectColorLevel(input) {
  const { env, isTTY, override } = input;
  const force = env["FORCE_COLOR"];
  if (override !== undefined) {
    if (override === false)
      return "none";
    if (override === true) {
      const forced = force === undefined ? "none" : forcedLevel(force, env);
      return forced !== "none" ? forced : terminalLevel(env);
    }
    if (!COLOR_LEVELS.includes(override)) {
      throw new RangeError(`ux: override ${JSON.stringify(override)} is not a color level`);
    }
    return override;
  }
  if ((env["NO_COLOR"] ?? "") !== "")
    return "none";
  if (force !== undefined)
    return forcedLevel(force, env);
  if (env["TERM"] === "dumb")
    return "none";
  if (isTTY !== true)
    return "none";
  return terminalLevel(env);
}
// ../../../../get-east-asian-width@1.7.0/node_modules/get-east-asian-width/lookup-data.js
var ambiguousMinimalCodePoint = 161;
var ambiguousMaximumCodePoint = 1114109;
var ambiguousRanges = [161, 161, 164, 164, 167, 168, 170, 170, 173, 174, 176, 180, 182, 186, 188, 191, 198, 198, 208, 208, 215, 216, 222, 225, 230, 230, 232, 234, 236, 237, 240, 240, 242, 243, 247, 250, 252, 252, 254, 254, 257, 257, 273, 273, 275, 275, 283, 283, 294, 295, 299, 299, 305, 307, 312, 312, 319, 322, 324, 324, 328, 331, 333, 333, 338, 339, 358, 359, 363, 363, 462, 462, 464, 464, 466, 466, 468, 468, 470, 470, 472, 472, 474, 474, 476, 476, 593, 593, 609, 609, 708, 708, 711, 711, 713, 715, 717, 717, 720, 720, 728, 731, 733, 733, 735, 735, 768, 879, 913, 929, 931, 937, 945, 961, 963, 969, 1025, 1025, 1040, 1103, 1105, 1105, 8208, 8208, 8211, 8214, 8216, 8217, 8220, 8221, 8224, 8226, 8228, 8231, 8240, 8240, 8242, 8243, 8245, 8245, 8251, 8251, 8254, 8254, 8308, 8308, 8319, 8319, 8321, 8324, 8364, 8364, 8451, 8451, 8453, 8453, 8457, 8457, 8467, 8467, 8470, 8470, 8481, 8482, 8486, 8486, 8491, 8491, 8531, 8532, 8539, 8542, 8544, 8555, 8560, 8569, 8585, 8585, 8592, 8601, 8632, 8633, 8658, 8658, 8660, 8660, 8679, 8679, 8704, 8704, 8706, 8707, 8711, 8712, 8715, 8715, 8719, 8719, 8721, 8721, 8725, 8725, 8730, 8730, 8733, 8736, 8739, 8739, 8741, 8741, 8743, 8748, 8750, 8750, 8756, 8759, 8764, 8765, 8776, 8776, 8780, 8780, 8786, 8786, 8800, 8801, 8804, 8807, 8810, 8811, 8814, 8815, 8834, 8835, 8838, 8839, 8853, 8853, 8857, 8857, 8869, 8869, 8895, 8895, 8978, 8978, 9312, 9449, 9451, 9547, 9552, 9587, 9600, 9615, 9618, 9621, 9632, 9633, 9635, 9641, 9650, 9651, 9654, 9655, 9660, 9661, 9664, 9665, 9670, 9672, 9675, 9675, 9678, 9681, 9698, 9701, 9711, 9711, 9733, 9734, 9737, 9737, 9742, 9743, 9756, 9756, 9758, 9758, 9792, 9792, 9794, 9794, 9824, 9825, 9827, 9829, 9831, 9834, 9836, 9837, 9839, 9839, 9886, 9887, 9919, 9919, 9926, 9933, 9935, 9939, 9941, 9953, 9955, 9955, 9960, 9961, 9963, 9969, 9972, 9972, 9974, 9977, 9979, 9980, 9982, 9983, 10045, 10045, 10102, 10111, 11094, 11097, 12872, 12879, 57344, 63743, 65024, 65039, 65533, 65533, 127232, 127242, 127248, 127277, 127280, 127337, 127344, 127373, 127375, 127376, 127387, 127404, 917760, 917999, 983040, 1048573, 1048576, 1114109];
var fullwidthMinimalCodePoint = 12288;
var fullwidthMaximumCodePoint = 65510;
var fullwidthRanges = [12288, 12288, 65281, 65376, 65504, 65510];
var wideMinimalCodePoint = 4352;
var wideMaximumCodePoint = 262141;
var wideRanges = [4352, 4447, 8986, 8987, 9001, 9002, 9193, 9196, 9200, 9200, 9203, 9203, 9725, 9726, 9748, 9749, 9776, 9783, 9800, 9811, 9855, 9855, 9866, 9871, 9875, 9875, 9889, 9889, 9898, 9899, 9917, 9918, 9924, 9925, 9934, 9934, 9940, 9940, 9962, 9962, 9970, 9971, 9973, 9973, 9978, 9978, 9981, 9981, 9989, 9989, 9994, 9995, 10024, 10024, 10060, 10060, 10062, 10062, 10067, 10069, 10071, 10071, 10133, 10135, 10160, 10160, 10175, 10175, 11035, 11036, 11088, 11088, 11093, 11093, 11904, 11929, 11931, 12019, 12032, 12245, 12272, 12287, 12289, 12350, 12353, 12438, 12441, 12543, 12549, 12591, 12593, 12686, 12688, 12773, 12783, 12830, 12832, 12871, 12880, 42124, 42128, 42182, 43360, 43388, 44032, 55203, 63744, 64255, 65040, 65049, 65072, 65106, 65108, 65126, 65128, 65131, 94176, 94180, 94192, 94198, 94208, 101594, 101631, 101664, 101760, 101874, 101888, 102801, 102816, 102866, 110576, 110579, 110581, 110587, 110589, 110590, 110592, 110888, 110898, 110898, 110928, 110930, 110933, 110933, 110948, 110952, 110960, 111355, 119552, 119638, 119648, 119670, 126980, 126980, 127183, 127183, 127374, 127374, 127377, 127386, 127406, 127406, 127488, 127490, 127504, 127547, 127552, 127560, 127568, 127569, 127584, 127589, 127744, 127776, 127789, 127797, 127799, 127868, 127870, 127891, 127904, 127946, 127951, 127955, 127968, 127984, 127988, 127988, 127992, 128062, 128064, 128064, 128066, 128252, 128255, 128317, 128331, 128334, 128336, 128359, 128378, 128378, 128405, 128406, 128420, 128420, 128507, 128591, 128640, 128709, 128716, 128716, 128720, 128722, 128725, 128729, 128732, 128735, 128747, 128748, 128756, 128764, 128986, 128986, 128992, 129003, 129008, 129008, 129292, 129338, 129340, 129349, 129351, 129535, 129648, 129660, 129664, 129734, 129736, 129736, 129740, 129757, 129759, 129771, 129775, 129786, 131072, 196605, 196608, 262141];

// ../../../../get-east-asian-width@1.7.0/node_modules/get-east-asian-width/utilities.js
var isInRange = (ranges, codePoint) => {
  let low = 0;
  let high = Math.floor(ranges.length / 2) - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const i = mid * 2;
    if (codePoint < ranges[i]) {
      high = mid - 1;
    } else if (codePoint > ranges[i + 1]) {
      low = mid + 1;
    } else {
      return true;
    }
  }
  return false;
};

// ../../../../get-east-asian-width@1.7.0/node_modules/get-east-asian-width/lookup.js
var commonCjkCodePoint = 19968;
var [wideFastPathStart, wideFastPathEnd] = /* @__PURE__ */ findWideFastPathRange(wideRanges);
function findWideFastPathRange(ranges) {
  let fastPathStart = ranges[0];
  let fastPathEnd = ranges[1];
  for (let index = 0;index < ranges.length; index += 2) {
    const start = ranges[index];
    const end = ranges[index + 1];
    if (commonCjkCodePoint >= start && commonCjkCodePoint <= end) {
      return [start, end];
    }
    if (end - start > fastPathEnd - fastPathStart) {
      fastPathStart = start;
      fastPathEnd = end;
    }
  }
  return [fastPathStart, fastPathEnd];
}
var isAmbiguous = (codePoint) => {
  if (codePoint < ambiguousMinimalCodePoint || codePoint > ambiguousMaximumCodePoint) {
    return false;
  }
  return isInRange(ambiguousRanges, codePoint);
};
var isFullwidth = (codePoint) => {
  if (codePoint < fullwidthMinimalCodePoint || codePoint > fullwidthMaximumCodePoint) {
    return false;
  }
  return isInRange(fullwidthRanges, codePoint);
};
var isWide = (codePoint) => {
  if (codePoint >= wideFastPathStart && codePoint <= wideFastPathEnd) {
    return true;
  }
  if (codePoint < wideMinimalCodePoint || codePoint > wideMaximumCodePoint) {
    return false;
  }
  return isInRange(wideRanges, codePoint);
};

// ../../../../get-east-asian-width@1.7.0/node_modules/get-east-asian-width/index.js
function validate(codePoint) {
  if (!Number.isSafeInteger(codePoint)) {
    throw new TypeError(`Expected a code point, got \`${typeof codePoint}\`.`);
  }
}
function eastAsianWidth(codePoint, { ambiguousAsWide = false } = {}) {
  validate(codePoint);
  if (isFullwidth(codePoint) || isWide(codePoint) || ambiguousAsWide && isAmbiguous(codePoint)) {
    return 2;
  }
  return 1;
}

// ../../../../@osdlc+ux@0.1.1/node_modules/@osdlc/ux/dist/text.js
var ESC = 27;
var BEL = 7;
var C1_CSI = 155;
var C1_ST = 156;
var STRING_7BIT = new Set([93, 80, 88, 94, 95]);
var STRING_8BIT = new Set([157, 144, 152, 158, 159]);
var BIDI = "\\u061c\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069";
var CONTROL = new RegExp(`[\\u0000-\\u001f\\u007f-\\u009f${BIDI}]`);
function stripControls(text, options = {}) {
  let out = "";
  let i = 0;
  const n = text.length;
  const code = (at) => at < n ? text.charCodeAt(at) : -1;
  const skipString = (at) => {
    while (at < n) {
      const c = code(at);
      if (c === BEL || c === C1_ST)
        return at + 1;
      if (c === ESC)
        return code(at + 1) === 92 ? at + 2 : at;
      at++;
    }
    return n;
  };
  const skipCsi = (at) => {
    while (at < n) {
      const c = code(at);
      if (c >= 64 && c <= 126)
        return at + 1;
      if (c < 32 || c > 63)
        return at;
      at++;
    }
    return n;
  };
  while (i < n) {
    const c = code(i);
    if (c === ESC) {
      const next = code(i + 1);
      if (next === 91)
        i = skipCsi(i + 2);
      else if (STRING_7BIT.has(next))
        i = skipString(i + 2);
      else if (next >= 32 && next <= 126) {
        let at = i + 1;
        while (code(at) >= 32 && code(at) <= 47)
          at++;
        const final = code(at);
        i = final >= 48 && final <= 126 ? at + 1 : at;
      } else
        i += 1;
      continue;
    }
    if (c === C1_CSI) {
      i = skipCsi(i + 1);
      continue;
    }
    if (STRING_8BIT.has(c)) {
      i = skipString(i + 1);
      continue;
    }
    const keep = c === 10 && options.newline === true || c === 9 && options.tab === true || !CONTROL.test(text[i]);
    if (keep)
      out += text[i];
    i++;
  }
  return out;
}
var segmenter;
var graphemes = (text) => (segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" })).segment(text);
var ZERO_WIDTH = /^[\p{M}\p{Cf}\p{Cc}]+$/u;
var WIDE_EMOJI = /\p{Emoji_Presentation}|️/u;
function clusterWidth(cluster) {
  if (ZERO_WIDTH.test(cluster))
    return 0;
  if (WIDE_EMOJI.test(cluster))
    return 2;
  return eastAsianWidth(cluster.codePointAt(0));
}
function displayWidth(text) {
  let width = 0;
  for (const { segment } of graphemes(text))
    width += clusterWidth(segment);
  return width;
}
// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/safe.js
function safe(text) {
  return stripControls(text, { newline: true, tab: true });
}

// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/failure.js
var EXIT_FAILURE = {
  missingTool: 22,
  service: 23,
  repository: 24,
  unreachable: 25
};
var FAILURE_EXIT = {
  "not-installed": EXIT_FAILURE.missingTool,
  "not-executable": EXIT_FAILURE.missingTool,
  "not-authenticated": EXIT_FAILURE.service,
  "missing-token": EXIT_FAILURE.service,
  "not-found": EXIT_FAILURE.service,
  tls: EXIT_FAILURE.service,
  http: EXIT_FAILURE.service,
  unreadable: EXIT_FAILURE.service,
  unsupported: EXIT_FAILURE.service,
  "not-a-repo": EXIT_FAILURE.repository,
  "no-remote": EXIT_FAILURE.repository,
  "bad-remote": EXIT_FAILURE.repository,
  "bad-cwd": EXIT_FAILURE.repository,
  network: EXIT_FAILURE.unreachable,
  "remote-unreachable": EXIT_FAILURE.unreachable,
  timeout: EXIT_FAILURE.unreachable,
  "rate-limited": EXIT_FAILURE.unreachable
};
function exitCodeFor(failure) {
  return Object.hasOwn(FAILURE_EXIT, failure.kind) ? FAILURE_EXIT[failure.kind] : EXIT.error;
}
function failureOf(thrown) {
  if (isFailure(thrown))
    return thrown;
  if (typeof thrown === "object" && thrown !== null) {
    const carried = thrown.failure;
    if (isFailure(carried))
      return carried;
  }
  return null;
}
function renderError(message, name) {
  return safe(`${name === undefined || name === "" ? message : `${name}: ${message}`}
`);
}
function renderFailure(failure, name) {
  return renderError(describe(failure), name);
}

// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/io.js
var processIo = {
  stdout: (text) => {
    process.stdout.write(text);
  },
  stderr: (text) => {
    process.stderr.write(text);
  }
};
function processContext() {
  return {
    io: processIo,
    cwd: process.cwd(),
    env: process.env,
    terminal: {
      stdin: process.stdin.isTTY === true,
      stdout: process.stdout.isTTY === true,
      stderr: process.stderr.isTTY === true,
      ...process.stdout.columns !== undefined ? { columns: process.stdout.columns } : {}
    }
  };
}

// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/prompt.js
var PAUSE = new Int32Array(new SharedArrayBuffer(4));
class NotInteractiveError extends Error {
  reason;
  flag;
  exit;
  constructor(reason, options = {}) {
    const what = reason === "no-terminal" ? "cannot ask: there is no terminal to answer on" : "no answer: input ended before one was typed";
    super(options.flag === undefined ? what : `${what}. Pass ${options.flag} instead.`);
    this.name = "NotInteractiveError";
    this.reason = reason;
    this.flag = options.flag;
    this.exit = reason === "no-terminal" ? EXIT.usage : EXIT.error;
  }
}

// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/version-text.js
function renderVersion(name, version, json) {
  return json ? `${JSON.stringify({ schemaVersion: 1, kind: "version", name, version }, null, 2)}
` : `${name} ${version}
`;
}

// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/where.js
import { existsSync, realpathSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
function realPath(path) {
  try {
    return realpathSync(path);
  } catch {
    return null;
  }
}
function installDir(real) {
  const segments = real.split(sep);
  const at = segments.lastIndexOf("node_modules");
  if (at === -1)
    return null;
  const scoped = segments[at + 1]?.startsWith("@") === true;
  return segments.slice(0, Math.min(segments.length, at + (scoped ? 3 : 2))).join(sep);
}
function packageDir(start) {
  let dir = resolve(start);
  for (;; ) {
    if (existsSync(join(dir, "package.json")))
      return dir;
    const parent = dirname(dir);
    if (parent === dir)
      return null;
    dir = parent;
  }
}
function isCompiledScript(script) {
  return /^(\/\$bunfs\/|[A-Za-z]:[\\/]~BUN[\\/])/.test(script);
}
function where(input) {
  const compiled = input.script !== undefined && isCompiledScript(input.script);
  const running = compiled ? input.execPath : input.script;
  const file = running === undefined ? null : realPath(running) ?? resolve(running);
  const install = file === null ? null : installDir(file);
  const checkout = input.devlink?.checkout ?? null;
  const from = checkout !== null ? { kind: "checkout", path: checkout } : install !== null ? { kind: "install", path: install } : packageFrom(file);
  return {
    name: input.name,
    version: input.version ?? null,
    file,
    compiled,
    from,
    chosenBy: chosenBy(input.devlink)
  };
}
function chosenBy(devlink) {
  if (devlink === null)
    return null;
  const { script: _script, ...rest } = devlink;
  return rest;
}
function packageFrom(file) {
  const dir = file === null ? null : packageDir(dirname(file));
  return dir === null ? { kind: "unknown", path: null } : { kind: "package", path: dir };
}
function renderWhere(w) {
  const lines = [w.version === null ? w.name : `${w.name} ${w.version}`];
  const file = w.file ?? "unknown";
  lines.push(`file      ${w.compiled ? `${file} (compiled binary)` : file}`);
  const from = w.from.kind === "install" ? `install ${w.from.path}` : w.from.kind === "checkout" ? `checkout ${w.from.path}` : w.from.kind === "package" ? `package ${w.from.path} (not in node_modules)` : "unknown (no package.json above the file)";
  lines.push(`from      ${from}`);
  if (w.chosenBy !== null)
    lines.push(`chosen by ${w.chosenBy.text}`);
  return `${lines.join(`
`)}
`;
}

// ../../../../@osdlc+cli-tool@0.21.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/run-main.js
var BROKEN_PIPE = new Set(["EPIPE", "ERR_STREAM_DESTROYED"]);
function quietOnBrokenPipe(stream, exit = (code) => process.exit(code)) {
  let exited = false;
  stream.on("error", (err) => {
    if (err.code === undefined || !BROKEN_PIPE.has(err.code))
      throw err;
    if (exit === null || exited)
      return;
    exited = true;
    exit(0);
  });
}
async function runMain(main, options) {
  if (options.context === undefined) {
    quietOnBrokenPipe(process.stdout, null);
    quietOnBrokenPipe(process.stderr, null);
  }
  const ctx = options.context ?? processContext();
  const argv = options.argv ?? process.argv.slice(2);
  if (options.devlink !== undefined) {
    const code = options.devlink(argv, ctx);
    if (code !== null) {
      process.exitCode = code;
      return;
    }
  }
  if (options.version !== undefined && argv[0] === "--version") {
    ctx.io.stdout(renderVersion(options.name, options.version, argv.includes("--json")));
    process.exitCode = EXIT.ok;
    return;
  }
  if (argv[0] === "--where") {
    const described = options.devlink?.describe?.() ?? null;
    const w = where({
      name: options.name,
      version: options.version,
      script: described?.script ?? options.script ?? process.argv[1],
      execPath: options.execPath ?? process.execPath,
      devlink: described
    });
    ctx.io.stdout(argv.includes("--json") ? `${JSON.stringify(w)}
` : renderWhere(w));
    process.exitCode = EXIT.ok;
    return;
  }
  try {
    process.exitCode = await main(argv, ctx);
  } catch (err) {
    if (err instanceof NotInteractiveError) {
      ctx.io.stderr(renderError(err.message, options.name));
      process.exitCode = err.exit;
      return;
    }
    const failure = failureOf(err);
    if (failure !== null) {
      ctx.io.stderr(renderFailure(failure, options.name));
      process.exitCode = exitCodeFor(failure);
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    ctx.io.stderr(renderError(message, options.name));
    process.exitCode = EXIT.error;
  }
}
// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/exit.js
var EXIT3 = {
  ok: 0,
  error: 1,
  usage: 2
};
var DOMAIN_EXIT_MIN2 = 10;
var DOMAIN_EXIT_MAX2 = 63;
function isDomainExit2(code) {
  return Number.isInteger(code) && code >= DOMAIN_EXIT_MIN2 && code <= DOMAIN_EXIT_MAX2;
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/safe.js
function safe2(text) {
  return stripControls(text, { newline: true, tab: true });
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/failure.js
var EXIT_FAILURE3 = {
  missingTool: 22,
  service: 23,
  repository: 24,
  unreachable: 25
};
var FAILURE_EXIT3 = {
  "not-installed": EXIT_FAILURE3.missingTool,
  "not-executable": EXIT_FAILURE3.missingTool,
  "not-authenticated": EXIT_FAILURE3.service,
  "missing-token": EXIT_FAILURE3.service,
  "not-found": EXIT_FAILURE3.service,
  tls: EXIT_FAILURE3.service,
  http: EXIT_FAILURE3.service,
  unreadable: EXIT_FAILURE3.service,
  unsupported: EXIT_FAILURE3.service,
  "not-a-repo": EXIT_FAILURE3.repository,
  "no-remote": EXIT_FAILURE3.repository,
  "bad-remote": EXIT_FAILURE3.repository,
  "bad-cwd": EXIT_FAILURE3.repository,
  network: EXIT_FAILURE3.unreachable,
  "remote-unreachable": EXIT_FAILURE3.unreachable,
  timeout: EXIT_FAILURE3.unreachable,
  "rate-limited": EXIT_FAILURE3.unreachable
};
function exitCodeFor3(failure) {
  return Object.hasOwn(FAILURE_EXIT3, failure.kind) ? FAILURE_EXIT3[failure.kind] : EXIT3.error;
}
function failureOf3(thrown) {
  if (isFailure(thrown))
    return thrown;
  if (typeof thrown === "object" && thrown !== null) {
    const carried = thrown.failure;
    if (isFailure(carried))
      return carried;
  }
  return null;
}
function renderError3(message, name) {
  return safe2(`${name === undefined || name === "" ? message : `${name}: ${message}`}
`);
}
function renderFailure3(failure, name) {
  return renderError3(describe(failure), name);
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/command/define.js
var OUTCOME = Symbol("cli-tool.outcome");
function isOutcome(value) {
  return typeof value === "object" && value !== null && OUTCOME in value;
}

class CommandError extends Error {
  exit;
  hint;
  code;
  constructor(message, options = {}) {
    super(message);
    this.name = "CommandError";
    this.exit = options.exit ?? EXIT3.error;
    this.hint = options.hint;
    this.code = options.code ?? "error";
  }
}

class UsageError extends CommandError {
  constructor(message) {
    super(message, { exit: EXIT3.usage, code: "usage" });
    this.name = "UsageError";
  }
}
var BUILTIN_FLAGS = {
  json: { kind: "boolean", help: "answer as one JSON document on stdout" },
  output: {
    kind: "enum",
    choices: ["text", "json", "jsonl"],
    valueName: "mode",
    help: "text, json (the same as --json), or jsonl: one JSON object per line"
  },
  help: { kind: "boolean", short: "h", help: "show help for this command" },
  all: {
    kind: "boolean",
    help: "with --help: every flag, the long description and the exit codes"
  }
};
var RESERVED_KEYS = ["schemaVersion", "kind"];
var RESERVED_EXITS = Object.values(EXIT_FAILURE3);
var RESERVED_EXIT_RANGE = `${Math.min(...RESERVED_EXITS)}-${Math.max(...RESERVED_EXITS)}`;
function checkFlags(flags, what) {
  for (const [key, decl] of Object.entries(flags)) {
    if (Object.hasOwn(BUILTIN_FLAGS, key) || key === "version") {
      throw new Error(`${what} '${key}' is provided by the app; do not declare it`);
    }
    if (decl.short === "h") {
      throw new Error(`${what} '${key}' takes -h, which is the app's short for --help`);
    }
  }
}
function checkReserved(schema, what) {
  const shape = schema.shape;
  if (shape === undefined)
    throw new Error(`defineCommand: ${what} must be a z.object`);
  for (const key of RESERVED_KEYS) {
    if (Object.hasOwn(shape, key)) {
      throw new Error(`defineCommand: ${what} may not declare '${key}'; the app adds it`);
    }
  }
}
function elementObjects(schema, seen = new Set) {
  if (schema === undefined)
    return null;
  if (seen.has(schema))
    return [];
  seen.add(schema);
  if (schema.shape !== undefined)
    return [schema];
  const def = schema.def ?? {};
  const all = (parts) => {
    const out = [];
    for (const part of parts) {
      const found = elementObjects(part, seen);
      if (found === null)
        return null;
      out.push(...found);
    }
    return out;
  };
  if (def.type === "union")
    return all(def.options ?? []);
  if (def.type === "intersection")
    return all([def.left, def.right]);
  if (def.type === "pipe")
    return elementObjects(def.in, seen);
  if (def.type === "lazy")
    return elementObjects(def.getter?.(), seen);
  return null;
}
function checkCommand(spec) {
  if (spec.summary.trim() === "")
    throw new Error("defineCommand: summary is empty");
  checkFlags(spec.flags ?? {}, "defineCommand: flag");
  for (const code of Object.keys(spec.exits ?? {}).map(Number)) {
    if (!(code === EXIT3.error || isDomainExit2(code))) {
      throw new Error(`defineCommand: exit code ${code} must be ${EXIT3.error} or in ${DOMAIN_EXIT_MIN2}-${DOMAIN_EXIT_MAX2}`);
    }
    if (RESERVED_EXITS.includes(code)) {
      throw new Error(`defineCommand: exit code ${code} is one of the shared failure codes (${RESERVED_EXIT_RANGE}); pick another`);
    }
  }
  if (spec.output !== undefined) {
    checkReserved(spec.output, "output");
    if (spec.items !== undefined) {
      const shape = spec.output.shape;
      const field = Object.hasOwn(shape, spec.items.field) ? shape[spec.items.field] : undefined;
      if (field?.def?.type !== "array") {
        throw new Error(`defineCommand: items.field '${spec.items.field}' is not an array of the output`);
      }
      const objects = elementObjects(field.def.element);
      if (objects === null) {
        throw new Error(`defineCommand: items.field '${spec.items.field}' must hold objects, or unions of objects`);
      }
      for (const element of objects)
        checkReserved(element, "an items element");
    }
  }
  if (spec.events !== undefined)
    checkReserved(spec.events.schema, "events.schema");
}
function commandKit(options) {
  return {
    globals: options.globals,
    command(spec) {
      checkCommand(spec);
      if ("interactive" in spec && spec.interactive === true) {
        return { ...spec, type: "command" };
      }
      if (!("output" in spec)) {
        throw new Error("defineCommand: a command declares its output, or says interactive: true when it has none");
      }
      return { ...spec, type: "command" };
    },
    group(spec) {
      if (spec.summary.trim() === "")
        throw new Error("defineGroup: summary is empty");
      return { ...spec, commands: spec.commands ?? {}, type: "group" };
    }
  };
}
var plain = commandKit({ globals: {} });
function defineCommand(spec) {
  return plain.command(spec);
}
function isGroup(node) {
  return node.type === "group";
}
function isInteractive(command) {
  return "interactive" in command && command.interactive === true;
}
// ../../../../zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array, separator = "|") {
  return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}

class Cached {
  constructor(getter) {
    this._getter = getter;
    this._value = undefined;
  }
  get value() {
    const getter = this._getter;
    if (getter !== undefined) {
      this._value = getter();
      this._getter = undefined;
    }
    return this._value;
  }
}
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object, key, getter) {
  let value = undefined;
  Object.defineProperty(object, key, {
    get() {
      if (value === EVALUATING) {
        return;
      }
      if (value === undefined) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object, key, {
        value: v
      });
    },
    configurable: true
  });
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== undefined && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({ type: "nonoptional", innerType: value }));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a;
  for (let i = start;i < issues.length; i++) {
    (_a = issues[i]).schema ?? (_a.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config) {
  var _a;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a = iss).schema ?? (_a.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : undefined;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0;i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? undefined : proto;
}
var installing;
var broke = false;
var breaker = {
  configurable: true,
  get() {
    broke = true;
    return;
  }
};
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = undefined;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: undefined };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}

// ../../../../zod@4.6.7/node_modules/zod/v4/core/core.js
var _a;
var _zodDesc = { value: undefined, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition;
      }
      try {
        return new Definition;
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition;
}
function $constructor(name, initializer, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = new Set;
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && new WeakSet;
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = undefined;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    if (initialized) {
      const own = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto = _.prototype;
    for (const k in proto) {
      if (!Object.prototype.hasOwnProperty.call(proto, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = undefined;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// ../../../../zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = {
  get: _getMessage,
  set: _setMessage,
  enumerable: true,
  configurable: true
};
var _issuesDesc = { value: undefined, enumerable: false };
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = undefined;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, undefined, {
  Parent: Error
});
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node = curr[el];
            if (terminal) {
              node._errors.push(mapper(issue));
            }
            curr = node;
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// ../../../../zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError;
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
function failure(Err, issues, ctx) {
  let error;
  return {
    success: false,
    get error() {
      if (!error) {
        error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = undefined;
        ctx = undefined;
      }
      return error;
    },
    set error(e) {
      error = e;
      issues = undefined;
      ctx = undefined;
    }
  };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate2 = (schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== undefined) {
    if (validator(value) !== COMPILE_INVALID)
      return true;
    if (validator.definite === true && _ctx === undefined)
      return false;
  }
  return validateFallback(schema, value, _ctx);
};
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// ../../../../zod@4.6.7/node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
  return new RegExp(`^${source}$`);
}
var date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// ../../../../zod@4.6.7/node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== undefined;
};
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// ../../../../zod@4.6.7/node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join(`
`)}
};`);
    return factory(...Object.values(this.closed));
  }
}

// ../../../../zod@4.6.7/node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 6,
  patch: 7
};

// ../../../../zod@4.6.7/node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      if (payload.memo)
        return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, {
  get "~standard"() {
    return hide(this, "~standard", standardProps(this));
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  }
});
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {}
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
  hostname.lastIndex = 0;
  return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url = validateURL(trimmed, def);
      if (url === URL_BAD_FORMAT) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === URL_UNPARSEABLE) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url, def.hostname)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid hostname",
          pattern: def.hostname.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      if (def.protocol && !urlProtocolOk(url, def.protocol)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid protocol",
          pattern: def.protocol.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== undefined && (!Number.isInteger(def.length) || def.length < 1))
    throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === undefined ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null)
      return payload;
    payload.issues.push({
      expected: "null",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result))
          break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== undefined && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === undefined) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, new Set);
        }
        for (const v of field.values)
          propValues[key].add(v);
        if (field.optin !== undefined)
          propValues[key].add(undefined);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      if (key === "__proto__")
        continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__")
        continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== undefined;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== undefined) ? "optional" : undefined);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  const keyIssues = new Map;
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values && !def.partial) {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          if (key === "__proto__")
            continue;
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__")
            continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          if (def.mode === "loose") {
            if (key === "__proto__")
              continue;
            payload.value[key] = input[key];
          } else {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          }
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    } else {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      let unrecognized;
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else if (values) {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const outKey = keyResult.value;
        if (outKey === "__proto__")
          continue;
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[outKey] = result.value;
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const values = new Set(def.values);
  inst._zod.values = values;
  defineLazyInternal(inst, "pattern", (zod) => {
    const vals = zod.def.values;
    return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? undefined : result.value;
  return payload;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? new Set([...values, undefined]) : undefined;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === undefined) {
      if (def.innerType._zod.optin !== "defaulted")
        return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise)
        return result.then((result) => handleOptionalResult(payload, result));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleCatchResult(payload, result, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodLazy = /* @__PURE__ */ $constructor("$ZodLazy", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "innerType", () => {
    const d = def;
    if (!d._cachedInner)
      d._cachedInner = def.getter();
    return d._cachedInner;
  });
  defineLazyInternal(inst, "pattern", (zod) => zod.innerType?._zod?.pattern);
  defineLazyInternal(inst, "propValues", (zod) => zod.innerType?._zod?.propValues);
  defineLazyInternal(inst, "optin", (zod) => zod.innerType?._zod?.optin ?? undefined);
  defineLazyInternal(inst, "optout", (zod) => zod.innerType?._zod?.optout ?? undefined);
  inst._zod.parse = (payload, ctx) => {
    const inner = inst._zod.innerType;
    return inner._zod.run(payload, ctx);
  };
});
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// ../../../../zod@4.6.7/node_modules/zod/v4/core/memoizer.js
class $ZodCyclicError extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
}
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap;
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve) {
  const cached = recursive.get(inst);
  if (cached !== undefined)
    return cached ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    case "lazy": {
      const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : undefined);
      merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check(value);
        else if (Array.isArray(value))
          for (const el of value)
            check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = new WeakMap;
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = {
  alloc(_inst, payload, empty) {
    const bucket = handoff;
    if (!bucket)
      return empty;
    handoff = undefined;
    const entry = { value: empty, issues: null };
    bucket.set(payload.value, entry);
    open.push(entry);
    return empty;
  },
  guard(inst) {
    var _a;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
          throw new $ZodCyclicError;
        return base(payload, ctx);
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  },
  attach(inst) {
    var _a;
    let isRecursiveInst;
    let rechecked = false;
    let lastCtx;
    let lastBucket;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (isRecursiveInst === undefined) {
          const walked = isRecursive(inst, new Set, false);
          if (walked === NONE) {
            inst._zod.parse = base;
            if (inst._zod.run === wrapped)
              inst._zod.run = base;
            return base(payload, ctx);
          }
          if (walked === PROVEN || rechecked)
            isRecursiveInst = true;
          else
            rechecked = true;
        }
        const input = payload.value;
        if (!isRef(input))
          return base(payload, ctx);
        let state = ctx[STATE];
        if (!state) {
          state = { buckets: new WeakMap, backEdges: undefined };
          ctx[STATE] = state;
        }
        let bucket;
        if (lastCtx === ctx) {
          bucket = lastBucket;
        } else {
          bucket = bucketFor(state, inst);
          lastCtx = ctx;
          lastBucket = bucket;
        }
        const hit = bucket.get(input);
        if (hit) {
          payload.value = hit.value;
          if (hit.issues) {
            if (hit.issues.length)
              payload.issues.push(...cloneIssues(hit.issues));
          } else {
            payload.memo = true;
            state.backEdges ?? (state.backEdges = new WeakSet);
            state.backEdges.add(hit.value);
          }
          return payload;
        }
        handoff = bucket;
        const depth = open.length;
        const result = base(payload, ctx);
        handoff = undefined;
        const entry = open.length > depth ? open.pop() : undefined;
        if (result instanceof Promise) {
          return result.then((r) => {
            if (entry)
              entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
            return r;
          });
        }
        if (entry)
          entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
        return result;
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  }
};
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== undefined && isRef(value) && backEdges.has(value);
}
// ../../../../zod@4.6.7/node_modules/zod/v4/locales/en.js
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    nan: "NaN"
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
      case "too_big": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
        const sizing = getSizing(issue.origin);
        if (sizing)
          return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
        const sizing = getSizing(issue.origin);
        if (sizing) {
          return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue.origin}`;
      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return {
    localeError: error()
  };
}
// ../../../../zod@4.6.7/node_modules/zod/v4/core/registries.js
var _a2;
class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// ../../../../zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
function _string(Class, params) {
  return new Class(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _number(Class, params) {
  return new Class(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
function _null2(Class, params) {
  return new Class({
    type: "null",
    ...normalizeParams(params)
  });
}
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// ../../../../zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    sharedDefsExtractedFor: undefined,
    sharedEmitDoneFor: undefined,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? undefined
  };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === undefined || result === "throw")
    throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = undefined;
  ctx.sharedEmitDoneFor = undefined;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    assignProps(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== undefined)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === undefined || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members) {
  const objects = [];
  for (const member of members) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required = new Set;
  for (const object of objects) {
    for (const key in object.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === undefined)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object.required ?? [])
      required.add(key);
  }
  const folded = { type: "object", properties };
  if (required.size)
    folded.required = [...required];
  if (objects.every((object) => object.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object of objects) {
      const constraint = undeclaredConstraint(object);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
    if (Object.keys(union).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union);
    const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        assignProps(schema, refSchema);
      }
      assignProps(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = new Map;
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json);
          else
            carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? [])
          foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// ../../../../zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
var narrowMin = (agg, key, value) => {
  if (agg[key] === undefined || value > agg[key])
    agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === undefined || value < agg[key])
    agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = new Set);
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = {
  greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
  less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
  multiple_of: (agg, def) => addDivisor(agg, def.value),
  number_format: formatContributor(NUMBER_FORMAT_RANGES),
  bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
  min_length: minContributor,
  max_length: maxContributor,
  length_equals: (agg, def) => narrowBoth(agg, def.length),
  min_size: minContributor,
  max_size: maxContributor,
  size_equals: (agg, def) => narrowBoth(agg, def.size),
  string_format: (agg, def) => {
    setFormat(agg, def.format);
    if (def.pattern)
      addPattern(agg, def.pattern);
    if (def.format === "base64" || def.format === "base64url")
      agg.contentEncoding = def.format;
    if (def.local || def.precision === -1)
      agg.laxFormat = true;
  },
  mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== undefined)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== undefined)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== undefined)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== undefined)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== undefined)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== undefined) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var exactPatterns = new Map([
  [base64Charset, base64],
  [base64urlCharset, base64url]
]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = new Set;
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== undefined)
      json.multipleOf = first;
    if (rest.length)
      json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var bigintProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "BigInt cannot be represented in JSON Schema");
};
var symbolProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Symbols cannot be represented in JSON Schema");
};
var nullProcessor = (_schema, ctx, json, _params) => {
  if (ctx.target === "openapi-3.0") {
    json.type = "string";
    json.nullable = true;
    json.enum = [null];
  } else {
    json.type = "null";
  }
};
var undefinedProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Undefined cannot be represented in JSON Schema");
};
var voidProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Void cannot be represented in JSON Schema");
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var anyProcessor = (_schema, _ctx, _json, _params) => {};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var dateProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Date cannot be represented in JSON Schema");
};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema"))
        return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var nanProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "NaN cannot be represented in JSON Schema");
};
var templateLiteralProcessor = (schema, _ctx, json, _params) => {
  const _json = json;
  const pattern = schema._zod.pattern;
  if (!pattern)
    throw new Error("Pattern not found in template literal");
  _json.type = "string";
  _json.pattern = pattern.source;
};
var fileProcessor = (schema, _ctx, json, _params) => {
  const _json = json;
  _json.type = "string";
  _json.format = "binary";
  _json.contentEncoding = "binary";
  const { minimum, maximum, mime } = aggregateChecks(schema);
  if (minimum !== undefined)
    _json.minLength = minimum;
  if (maximum !== undefined)
    _json.maxLength = maximum;
  if (!mime)
    return;
  if (mime.length === 0)
    _json.not = {};
  else if (mime.length === 1)
    _json.contentMediaType = mime[0];
  else
    _json.anyOf = mime.map((m) => ({ contentMediaType: m }));
};
var successProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var functionProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Function types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var mapProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Map cannot be represented in JSON Schema");
};
var setProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Set cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === undefined : field._zod.optout === undefined) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
};
var tupleProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "array";
  const prefixPath = ctx.target === "draft-2020-12" ? "prefixItems" : "items";
  const restPath = ctx.target === "draft-2020-12" ? "items" : ctx.target === "openapi-3.0" ? "items" : "additionalItems";
  const prefixItems = def.items.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, prefixPath, i]
  }));
  const rest = def.rest ? processSchema(def.rest, ctx, {
    ...params,
    path: [...params.path, restPath, ...ctx.target === "openapi-3.0" ? [def.items.length] : []]
  }) : null;
  let minItems = def.items.length;
  while (minItems > 0) {
    const item = def.items[minItems - 1];
    const optional = ctx.io === "input" ? inputOptin(item) !== undefined : item._zod.optout === "optional";
    if (!optional)
      break;
    minItems--;
  }
  const maxItems = def.items.length;
  const isClosed = !def.rest;
  if (ctx.target === "draft-2020-12") {
    json.prefixItems = prefixItems;
    if (isClosed) {
      json.items = false;
    } else if (rest) {
      json.items = rest;
    }
    if (minItems > 0)
      json.minItems = minItems;
    if (isClosed)
      json.maxItems = maxItems;
  } else if (ctx.target === "openapi-3.0") {
    json.items = {
      anyOf: prefixItems
    };
    if (rest) {
      json.items.anyOf.push(rest);
    }
    if (minItems > 0)
      json.minItems = minItems;
    if (isClosed)
      json.maxItems = maxItems;
  } else {
    json.items = prefixItems;
    if (isClosed) {
      json.additionalItems = false;
    } else if (rest) {
      json.additionalItems = rest;
    }
    if (minItems > 0)
      json.minItems = minItems;
    if (isClosed)
      json.maxItems = maxItems;
  }
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
};
function stringifyKeyNames(bySchema, json, visited) {
  if (json.$ref) {
    if (visited.has(json))
      return json;
    visited.add(json);
    const def = bySchema.get(json)?.def;
    if (!def)
      return json;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json[keyword];
    if (!Array.isArray(branches))
      continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i]))
      json = { ...json, [keyword]: mapped };
  }
  const types = Array.isArray(json.type) ? json.type : [json.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json.enum ?? (json.const !== undefined ? [json.const] : undefined);
  if (!numericType && !values?.some((v) => typeof v === "number"))
    return json;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
  if (rest.enum)
    rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number")
    rest.const = String(rest.const);
  if (!numericType)
    return rest;
  rest.type = "string";
  if (!values)
    rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
var pendingRecords = new WeakMap;
function rewriteKeyNames(ctx) {
  const bySchema = new Map;
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema))
      bySchema.set(entry.schema, entry);
  }
  const rewrites = new Map;
  for (const record of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names))
      continue;
    const rewritten = stringifyKeyNames(bySchema, names, new Set);
    if (rewritten !== names)
      rewrites.set(names, rewritten);
  }
  if (!rewrites.size)
    return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten)
        carrier.propertyNames = rewritten;
    }
  }
}
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = processSchema(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json.additionalProperties = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== undefined;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues.map(String);
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var promiseProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var lazyProcessor = (schema, ctx, _json, params) => {
  const innerType = schema._zod.innerType;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var allProcessors = {
  string: stringProcessor,
  number: numberProcessor,
  boolean: booleanProcessor,
  bigint: bigintProcessor,
  symbol: symbolProcessor,
  null: nullProcessor,
  undefined: undefinedProcessor,
  void: voidProcessor,
  never: neverProcessor,
  any: anyProcessor,
  unknown: unknownProcessor,
  date: dateProcessor,
  enum: enumProcessor,
  literal: literalProcessor,
  nan: nanProcessor,
  template_literal: templateLiteralProcessor,
  file: fileProcessor,
  success: successProcessor,
  custom: customProcessor,
  function: functionProcessor,
  transform: transformProcessor,
  map: mapProcessor,
  set: setProcessor,
  array: arrayProcessor,
  object: objectProcessor,
  union: unionProcessor,
  intersection: intersectionProcessor,
  tuple: tupleProcessor,
  record: recordProcessor,
  nullable: nullableProcessor,
  nonoptional: nonoptionalProcessor,
  default: defaultProcessor,
  prefault: prefaultProcessor,
  catch: catchProcessor,
  pipe: pipeProcessor,
  readonly: readonlyProcessor,
  promise: promiseProcessor,
  optional: optionalProcessor,
  lazy: lazyProcessor
};
function toJSONSchema(input, params) {
  if ("_idmap" in input) {
    const registry = input;
    const ctx = initializeContext({ ...params, processors: allProcessors });
    const defs = {};
    for (const entry of registry._idmap.entries()) {
      const [_, schema] = entry;
      processSchema(schema, ctx);
    }
    const schemas = {};
    const external = {
      registry,
      uri: params?.uri,
      defs
    };
    ctx.external = external;
    for (const entry of registry._idmap.entries()) {
      const [key, schema] = entry;
      extractDefs(ctx, schema);
      assignProp(schemas, key, finalize(ctx, schema));
    }
    if (Object.keys(defs).length > 0) {
      const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
      schemas.__shared = {
        [defsSegment]: defs
      };
    }
    return { schemas };
  }
  const ctx = initializeContext({ ...params, processors: allProcessors });
  processSchema(input, ctx);
  extractDefs(ctx, input);
  return finalize(ctx, input);
}
// ../../../../zod@4.6.7/node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue) => {
    self.issues.push(issue);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues) => {
    self.issues.push(...issues);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, undefined, {
  Parent: Error
});

// ../../../../zod@4.6.7/node_modules/zod/v4/classic/parse.js
var parse2 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// ../../../../zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, {
  check(...chks) {
    const def = this.def;
    return this.clone(mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), { parent: true });
  },
  with(...chks) {
    return this.check(...chks);
  },
  clone(def, params) {
    return clone(this, def, params);
  },
  brand() {
    return this;
  },
  register(reg, meta) {
    reg.add(this, meta);
    return this;
  },
  refine(check, params) {
    return this.check(refine(check, params));
  },
  superRefine(refinement, params) {
    return this.check(superRefine(refinement, params));
  },
  overwrite(fn) {
    return this.check(_overwrite(fn));
  },
  optional() {
    return optional(this);
  },
  exactOptional() {
    return exactOptional(this);
  },
  nullable() {
    return nullable(this);
  },
  nullish() {
    return optional(nullable(this));
  },
  nonoptional(params) {
    return nonoptional(this, params);
  },
  array() {
    return array(this);
  },
  or(arg) {
    return union([this, arg]);
  },
  and(arg) {
    return intersection(this, arg);
  },
  transform(tx) {
    return pipe(this, transform(tx));
  },
  default(d) {
    return _default(this, d);
  },
  prefault(d) {
    return prefault(this, d);
  },
  catch(params) {
    return _catch(this, params);
  },
  pipe(target) {
    return pipe(this, target);
  },
  readonly() {
    return readonly(this);
  },
  describe(description) {
    const cl = this.clone();
    globalRegistry.add(cl, { description });
    return cl;
  },
  meta(...args) {
    if (args.length === 0)
      return globalRegistry.get(this);
    const cl = this.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  },
  isOptional() {
    return this.safeParse(undefined).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(fn, ...args) {
    return args.length === 0 ? fn(this) : fn(this, ...args);
  },
  get "~standard"() {
    return hide(this, "~standard", {
      ...standardProps(this),
      jsonSchema: {
        input: createStandardJSONSchemaMethod(this, "input"),
        output: createStandardJSONSchemaMethod(this, "output")
      }
    });
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  },
  parse: function _parse(data, params) {
    return parse2(this, data, params, { callee: _parse });
  },
  parseAsync: async function _parseAsync(data, params) {
    return await parseAsync(this, data, params, { callee: _parseAsync });
  },
  safeParse(data, params) {
    return safeParse(this, data, params);
  },
  async safeParseAsync(data, params) {
    return safeParseAsync(this, data, params);
  },
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(value) {
    own(this, "spa", value);
  },
  validate(data, params) {
    return validate2(this, data, params);
  },
  validateAsync(data, params) {
    return validateAsync(this, data, params);
  },
  encode: function _encode(data, params) {
    return encode(this, data, params, { callee: _encode });
  },
  decode: function _decode(data, params) {
    return decode(this, data, params, { callee: _decode });
  },
  encodeAsync: async function _encodeAsync(data, params) {
    return await encodeAsync(this, data, params, { callee: _encodeAsync });
  },
  decodeAsync: async function _decodeAsync(data, params) {
    return await decodeAsync(this, data, params, { callee: _decodeAsync });
  },
  safeEncode(data, params) {
    return safeEncode(this, data, params);
  },
  safeDecode(data, params) {
    return safeDecode(this, data, params);
  },
  async safeEncodeAsync(data, params) {
    return safeEncodeAsync(this, data, params);
  },
  async safeDecodeAsync(data, params) {
    return safeDecodeAsync(this, data, params);
  },
  toJSONSchema(params) {
    return createToJSONSchemaMethod(this, {})(params);
  },
  get description() {
    return globalRegistry.get(this)?.description;
  },
  get _def() {
    return this._zod.def;
  }
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /* @__PURE__ */ derived({
  format: (inst) => aggregateChecks(inst).format ?? null,
  minLength: (inst) => aggregateChecks(inst).minimum ?? null,
  maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
  regex(...args) {
    return this.check(_regex(...args));
  },
  includes(...args) {
    return this.check(_includes(...args));
  },
  startsWith(...args) {
    return this.check(_startsWith(...args));
  },
  endsWith(...args) {
    return this.check(_endsWith(...args));
  },
  min(...args) {
    return this.check(_minLength(...args));
  },
  max(...args) {
    return this.check(_maxLength(...args));
  },
  length(...args) {
    return this.check(_length(...args));
  },
  nonempty(...args) {
    return this.check(_minLength(1, ...args));
  },
  lowercase(params) {
    return this.check(_lowercase(params));
  },
  uppercase(params) {
    return this.check(_uppercase(params));
  },
  trim() {
    return this.check(_trim());
  },
  normalize(...args) {
    return this.check(_normalize(...args));
  },
  toLowerCase() {
    return this.check(_toLowerCase());
  },
  toUpperCase() {
    return this.check(_toUpperCase());
  },
  slugify() {
    return this.check(_slugify());
  }
}));
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, {
  email(params) {
    return this.check(_email(ZodEmail, params));
  },
  url(params) {
    return this.check(_url(ZodURL, params));
  },
  jwt(params) {
    return this.check(_jwt(ZodJWT, params));
  },
  emoji(params) {
    return this.check(_emoji2(ZodEmoji, params));
  },
  guid(params) {
    return this.check(_guid(ZodGUID, params));
  },
  uuid(params) {
    return this.check(_uuid(ZodUUID, params));
  },
  uuidv4(params) {
    return this.check(_uuidv4(ZodUUID, params));
  },
  uuidv6(params) {
    return this.check(_uuidv6(ZodUUID, params));
  },
  uuidv7(params) {
    return this.check(_uuidv7(ZodUUID, params));
  },
  nanoid(params) {
    return this.check(_nanoid(ZodNanoID, params));
  },
  cuid(params) {
    return this.check(_cuid(ZodCUID, params));
  },
  cuid2(params) {
    return this.check(_cuid2(ZodCUID2, params));
  },
  ulid(params) {
    return this.check(_ulid(ZodULID, params));
  },
  base64(params) {
    return this.check(_base64(ZodBase64, params));
  },
  base64url(params) {
    return this.check(_base64url(ZodBase64URL, params));
  },
  xid(params) {
    return this.check(_xid(ZodXID, params));
  },
  ksuid(params) {
    return this.check(_ksuid(ZodKSUID, params));
  },
  ipv4(params) {
    return this.check(_ipv4(ZodIPv4, params));
  },
  ipv6(params) {
    return this.check(_ipv6(ZodIPv6, params));
  },
  cidrv4(params) {
    return this.check(_cidrv4(ZodCIDRv4, params));
  },
  cidrv6(params) {
    return this.check(_cidrv6(ZodCIDRv6, params));
  },
  e164(params) {
    return this.check(_e164(ZodE164, params));
  },
  datetime(params) {
    return this.check(_isoDateTime(ZodISODateTime, params));
  },
  date(params) {
    return this.check(_isoDate(ZodISODate, params));
  },
  time(params) {
    return this.check(_isoTime(ZodISOTime, params));
  },
  duration(params) {
    return this.check(_isoDuration(ZodISODuration, params));
  }
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  inst.isFinite = true;
}, /* @__PURE__ */ derived({
  minValue: (inst) => {
    const { minimum, exclusiveMinimum } = aggregateChecks(inst);
    return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
  },
  maxValue: (inst) => {
    const { maximum, exclusiveMaximum } = aggregateChecks(inst);
    return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
  },
  isInt: (inst) => {
    const { isInt, multipleOf } = aggregateChecks(inst);
    return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
  },
  format: (inst) => aggregateChecks(inst).format ?? null
}, {
  gt(value, params) {
    return this.check(_gt(value, params));
  },
  gte(value, params) {
    return this.check(_gte(value, params));
  },
  min(value, params) {
    return this.check(_gte(value, params));
  },
  lt(value, params) {
    return this.check(_lt(value, params));
  },
  lte(value, params) {
    return this.check(_lte(value, params));
  },
  max(value, params) {
    return this.check(_lte(value, params));
  },
  int(params) {
    return this.check(int(params));
  },
  safe(params) {
    return this.check(int(params));
  },
  positive(params) {
    return this.check(_gt(0, params));
  },
  nonnegative(params) {
    return this.check(_gte(0, params));
  },
  negative(params) {
    return this.check(_lt(0, params));
  },
  nonpositive(params) {
    return this.check(_lte(0, params));
  },
  multipleOf(value, params) {
    return this.check(_multipleOf(value, params));
  },
  step(value, params) {
    return this.check(_multipleOf(value, params));
  },
  finite() {
    return this;
  }
}));
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null3(params) {
  return _null2(ZodNull, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
}, {
  min(n, params) {
    return this.check(_minLength(n, params));
  },
  nonempty(params) {
    return this.check(_minLength(1, params));
  },
  max(n, params) {
    return this.check(_maxLength(n, params));
  },
  length(n, params) {
    return this.check(_length(n, params));
  },
  unwrap() {
    return this.element;
  }
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
  keyof() {
    return _enum(Object.keys(this._zod.def.shape));
  },
  catchall(catchall) {
    return this.clone(mergeDefs(this._zod.def, { catchall }));
  },
  passthrough() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  loose() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  strict() {
    return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
  },
  strip() {
    return this.clone(mergeDefs(this._zod.def, { catchall: undefined }));
  },
  extend(incoming) {
    return extend(this, incoming);
  },
  safeExtend(incoming) {
    return safeExtend(this, incoming);
  },
  merge(other) {
    return merge(this, other);
  },
  pick(mask) {
    return pick(this, mask);
  },
  omit(mask) {
    return omit(this, mask);
  },
  partial(...args) {
    return partial(ZodOptional, this, args[0]);
  },
  exactPartial(...args) {
    return partial(ZodExactOptional, this, args[0], "exactPartial");
  },
  required(...args) {
    return required(ZodNonOptional, this, args[0]);
  }
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodLazy = /* @__PURE__ */ $constructor("ZodLazy", (inst, def) => {
  $ZodLazy.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => lazyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.getter();
});
function lazy(getter) {
  return new ZodLazy({
    type: "lazy",
    getter
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
function json(params) {
  const jsonSchema = lazy(() => {
    return union([string2(params), number2(), boolean2(), _null3(), array(jsonSchema), record(string2(), jsonSchema)]);
  });
  return jsonSchema;
}
// ../../../../@osdlc+config-layers@0.13.1+969a6d035afea0f4/node_modules/@osdlc/config-layers/dist/did-you-mean.js
function distance(a, b) {
  let prev2 = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1;i <= a.length; i++) {
    const row = [i];
    for (let j = 1;j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, prev2[j - 2] + 1);
      }
      row.push(d);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}
function closestMatches2(input, candidates, opts = {}) {
  const max = opts.max ?? 3;
  const needle = input.toLowerCase();
  const limit = Math.max(1, Math.floor(needle.length / 3));
  const scored = [];
  for (const name of new Set(candidates)) {
    const hay = name.toLowerCase();
    const d = distance(needle, hay);
    if (d <= limit || needle.length >= 3 && hay.startsWith(needle))
      scored.push({ name, d });
  }
  scored.sort((x, y) => x.d - y.d || (x.name < y.name ? -1 : x.name > y.name ? 1 : 0));
  return scored.slice(0, max).map((s) => s.name);
}

// ../../../../commander@12.1.0/node_modules/commander/index.js
var { Argument } = require_argument();
var { Command } = require_command();
var { CommanderError, InvalidArgumentError } = require_error();
var { Help } = require_help();
var { Option } = require_option();
var $program = new Command;
var $createCommand = (name) => new Command(name);
var $createOption = (flags, description) => new Option(flags, description);
var $createArgument = (name, description) => new Argument(name, description);
var $Command = Command;
var $Option = Option;
var $Argument = Argument;
var $Help = Help;
var $CommanderError = CommanderError;
var $InvalidArgumentError = InvalidArgumentError;
var $InvalidOptionArgumentError = InvalidArgumentError;

// ../../../../commander@12.1.0/node_modules/commander/esm.mjs
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError: CommanderError2,
  InvalidArgumentError: InvalidArgumentError2,
  InvalidOptionArgumentError,
  Command: Command2,
  Argument: Argument2,
  Option: Option2,
  Help: Help2
} = exports_commander;

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/wrap.js
var DEFAULT_WIDTH2 = 80;
var MAX_WIDTH2 = 100;
var MIN_WIDTH = 40;
function helpWidth2(columns) {
  if (columns === undefined || !Number.isFinite(columns) || columns <= 0)
    return DEFAULT_WIDTH2;
  return Math.max(MIN_WIDTH, Math.min(MAX_WIDTH2, Math.floor(columns)));
}
function textWidth(text) {
  return displayWidth(stripControls(text));
}
function padTo(text, width) {
  return text + " ".repeat(Math.max(0, width - textWidth(text)));
}
function fill(words, width) {
  const lines = [];
  let line = "";
  let used = 0;
  for (const word of words) {
    const w = textWidth(word);
    if (line === "") {
      line = word;
      used = w;
    } else if (used + 1 + w <= width) {
      line += ` ${word}`;
      used += 1 + w;
    } else {
      lines.push(line);
      line = word;
      used = w;
    }
  }
  if (line !== "")
    lines.push(line);
  return lines;
}
var FENCE = /^\s*(```|~~~)/;
var KEPT = /^(\s|[-*+]\s|\d+[.)]\s|\$\s|\||#{1,6}(\s|$)|>)/;
function wrapText2(text, width = DEFAULT_WIDTH2) {
  const trailing = text.endsWith(`
`);
  const out = [];
  let prose = [];
  let fence;
  const flush = () => {
    if (prose.length === 0)
      return;
    out.push(...fill(prose.join(" ").split(/\s+/).filter(Boolean), width));
    prose = [];
  };
  for (const line of (trailing ? text.slice(0, -1) : text).split(`
`)) {
    const opens = FENCE.exec(line)?.[1];
    if (fence !== undefined) {
      out.push(line);
      if (opens === fence)
        fence = undefined;
    } else if (opens !== undefined) {
      flush();
      fence = opens;
      out.push(line);
    } else if (line === "" || KEPT.test(line)) {
      flush();
      out.push(line);
    } else {
      prose.push(line);
      if (line.trimEnd().endsWith(":"))
        flush();
    }
  }
  flush();
  return out.join(`
`) + (trailing ? `
` : "");
}
function columns2(rows, width = DEFAULT_WIDTH2, indent = "  ") {
  if (rows.length === 0)
    return "";
  const termWidth = Math.max(0, Math.min(Math.max(...rows.map((r) => textWidth(r.term))), Math.floor(width / 2) - indent.length));
  const lead = indent.length + termWidth + 2;
  return rows.map(({ term, text }) => {
    const words = text.split(/\s+/).filter(Boolean);
    const body = fill(words, Math.max(width - lead, 1));
    if (textWidth(term) > termWidth) {
      return [indent + term, ...body.map((l) => " ".repeat(lead) + l)].join(`
`);
    }
    const [first = "", ...rest] = body;
    return [
      `${indent}${padTo(term, termWidth)}  ${first}`.trimEnd(),
      ...rest.map((l) => " ".repeat(lead) + l)
    ].join(`
`);
  }).join(`
`);
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/define-cli.js
function kebab(name) {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}
function camelcase(long) {
  return long.split("-").reduce((out, word) => out + word.charAt(0).toUpperCase() + word.slice(1));
}
function assertNotNegated(name) {
  if (kebab(name).startsWith("no-")) {
    throw new Error(`defineCli: flag '${name}' renders as '--${kebab(name)}', which commander reads as a ` + `negation. Declare it positively and use kind 'tristate', or 'boolean' with ` + `negatable: true, for the off form.`);
  }
}
function optionFlags(name, decl) {
  const long = kebab(name);
  const short = decl.short === undefined ? "" : `-${decl.short}, `;
  if (decl.kind === "boolean")
    return `${short}--${decl.negatable === true ? "no-" : ""}${long}`;
  if (decl.kind === "count")
    return `${short}--${long}`;
  const value = decl.valueName ?? "value";
  return `${short}--${long} <${value}>`;
}
function equalsTerm(name, decl) {
  return `--${kebab(name)}[=<${decl.valueName ?? "value"}>]`;
}
function equalsFlags(flags) {
  const out = new Map;
  for (const [name, decl] of Object.entries(flags)) {
    if (decl.kind === "list" && decl.valueAfterEquals === true) {
      out.set(`--${kebab(name)}`, equalsTerm(name, decl));
    }
  }
  return out;
}
function equalsOnly(argv, bare) {
  const end = argv.indexOf("--");
  return argv.map((arg, i) => bare.has(arg) && (end === -1 || i < end) ? `${arg}=` : arg);
}
function buildOptions(name, decl) {
  assertNotNegated(name);
  if (decl.kind === "list" && decl.valueAfterEquals === true && decl.short !== undefined) {
    throw new Error(`defineCli: flag '${name}' takes its value after '=', which a short form cannot.`);
  }
  if (decl.kind === "tristate") {
    const long = kebab(name);
    const short = decl.short === undefined ? "" : `-${decl.short}, `;
    return [
      new Option2(`${short}--${long}`, decl.help),
      new Option2(`--no-${long}`, decl.offHelp ?? decl.help)
    ];
  }
  return [buildOption(name, decl)];
}
function buildOption(name, decl) {
  const option = new Option2(optionFlags(name, decl), decl.help);
  switch (decl.kind) {
    case "boolean":
      return option;
    case "count":
      return option.argParser((_, previous) => (previous ?? 0) + 1);
    case "enum": {
      const withChoices = option.choices([...decl.choices]);
      if (decl.default !== undefined)
        return withChoices.default(decl.default);
      return decl.required === true ? withChoices.makeOptionMandatory(true) : withChoices;
    }
    case "list": {
      const split = decl.commaSeparated !== false;
      return option.argParser((value, previous) => [
        ...previous ?? [],
        ...split ? value.split(",").map((part) => part.trim()) : [value]
      ]);
    }
    case "string":
      return decl.required === true ? option.makeOptionMandatory(true) : decl.default === undefined ? option : option.default(decl.default);
  }
}
function defineCli2(decl) {
  const terms = equalsFlags(decl.flags);
  const build = (io, all = true) => {
    const command = new Command2(decl.name).description(decl.summary).exitOverride().allowExcessArguments(false).helpOption(decl.autoHelp === false ? false : "-h, --help", "show this message").configureOutput({
      writeOut: (text) => io.stdout(text),
      writeErr: (text) => io.stderr(text),
      outputError: () => {}
    });
    const width = decl.width;
    command.configureHelp({
      ...width === undefined ? {} : { helpWidth: width },
      ...terms.size === 0 ? {} : { optionTerm: (option) => terms.get(option.long ?? "") ?? option.flags }
    });
    const epilogue = all ? decl.epilogue : decl.shortEpilogue;
    if (epilogue !== undefined) {
      const text = width === undefined ? epilogue : wrapText2(epilogue, width);
      command.addHelpText("after", `
${text}`);
    }
    for (const [name, flag] of Object.entries(decl.flags)) {
      for (const option of buildOptions(name, flag)) {
        command.addOption(flag.hidden === true && !all ? option.hideHelp() : option);
      }
    }
    for (const positional of decl.positionals ?? []) {
      const inner = positional.variadic === true ? `${positional.name}...` : positional.name;
      const wrapped = positional.required === true ? `<${inner}>` : `[${inner}]`;
      command.argument(wrapped, positional.help ?? "");
    }
    return command;
  };
  return {
    parse(argv, io) {
      const command = build(io);
      try {
        command.parse(equalsOnly(argv, terms), { from: "user" });
      } catch (err) {
        if (!(err instanceof CommanderError2))
          throw err;
        if (err.code.startsWith("commander.help"))
          return { status: "help" };
        return { status: "error", message: err.message.replace(/^error:\s*/, "") };
      }
      const values = command.opts();
      for (const [name, flag] of Object.entries(decl.flags)) {
        const attribute = camelcase(kebab(name));
        if (attribute !== name && Object.hasOwn(values, attribute)) {
          if (values[name] === undefined)
            values[name] = values[attribute];
          delete values[attribute];
        }
        if (values[name] !== undefined)
          continue;
        if (flag.kind === "boolean")
          values[name] = false;
        else if (flag.kind === "count")
          values[name] = 0;
        else if (flag.kind === "list" && flag.default !== undefined) {
          values[name] = [...flag.default];
        }
      }
      return {
        status: "ok",
        values,
        positionals: command.args
      };
    },
    help(options) {
      let text = "";
      build({
        stdout: (chunk) => {
          text += chunk;
        },
        stderr: () => {}
      }, options?.all ?? true).outputHelp();
      return text;
    }
  };
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/io.js
function colorEnabled2(ctx, opts = {}) {
  if (opts.json === true)
    return false;
  return detectColorLevel({
    env: ctx.env,
    isTTY: ctx.terminal?.stdout === true,
    ...opts.override !== undefined ? { override: opts.override } : {}
  }) !== "none";
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/prompt.js
var PAUSE2 = new Int32Array(new SharedArrayBuffer(4));
class NotInteractiveError3 extends Error {
  reason;
  flag;
  exit;
  constructor(reason, options = {}) {
    const what = reason === "no-terminal" ? "cannot ask: there is no terminal to answer on" : "no answer: input ended before one was typed";
    super(options.flag === undefined ? what : `${what}. Pass ${options.flag} instead.`);
    this.name = "NotInteractiveError";
    this.reason = reason;
    this.flag = options.flag;
    this.exit = reason === "no-terminal" ? EXIT3.usage : EXIT3.error;
  }
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/command/args.js
var isStringArray = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");
function flagValue(name, decl, value) {
  const wrong = (what) => {
    throw new UsageError(`'${name}' takes ${what}`);
  };
  switch (decl.kind) {
    case "boolean":
      if (value === undefined)
        return decl.negatable === true;
      return typeof value === "boolean" ? value : wrong("true or false");
    case "tristate":
      if (value === undefined)
        return;
      return typeof value === "boolean" ? value : wrong("true or false");
    case "count":
      if (value === undefined)
        return 0;
      return Number.isInteger(value) && value >= 0 ? value : wrong("a whole number");
    case "string":
      if (value === undefined) {
        if (decl.required === true)
          throw new UsageError(`'${name}' is required`);
        return decl.default;
      }
      return typeof value === "string" ? value : wrong("a string");
    case "enum":
      if (value === undefined) {
        if (decl.required === true)
          throw new UsageError(`'${name}' is required`);
        return decl.default;
      }
      return typeof value === "string" && decl.choices.includes(value) ? value : wrong(`one of ${decl.choices.join(", ")}`);
    case "list":
      if (value === undefined)
        return decl.default === undefined ? undefined : [...decl.default];
      return isStringArray(value) ? [...value] : wrong("an array of strings");
  }
}
function inputFromArgs(flags, positionals, args) {
  if (args === undefined || args === null)
    args = {};
  if (typeof args !== "object" || Array.isArray(args)) {
    throw new UsageError("the arguments must be a JSON object");
  }
  const given = args;
  const known = new Set([...Object.keys(flags), ...positionals.map((p) => p.name), "rest"]);
  for (const key of Object.keys(given)) {
    if (!known.has(key))
      throw new UsageError(`unknown argument '${key}'`);
  }
  const out = {};
  for (const [name, decl] of Object.entries(flags))
    out[name] = flagValue(name, decl, given[name]);
  const words = [];
  let gap;
  for (const p of positionals) {
    const value = given[p.name];
    if (value === undefined || p.variadic === true && isStringArray(value) && value.length === 0) {
      if (p.required === true)
        throw new UsageError(`'${p.name}' is required`);
      gap ??= p.name;
      continue;
    }
    if (gap !== undefined)
      throw new UsageError(`'${p.name}' needs '${gap}' too`);
    if (p.variadic === true) {
      if (!isStringArray(value))
        throw new UsageError(`'${p.name}' takes an array of strings`);
      words.push(...value);
    } else {
      if (typeof value !== "string")
        throw new UsageError(`'${p.name}' takes a string`);
      words.push(value);
    }
  }
  const rest = given["rest"];
  if (rest !== undefined && !isStringArray(rest)) {
    throw new UsageError(`'rest' takes an array of strings`);
  }
  return { flags: out, positionals: words, rest: rest ?? [] };
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/command/schema.js
function flagSchema(name, decl) {
  const cli = {
    flag: decl.kind === "boolean" && decl.negatable === true ? `--no-${kebab(name)}` : `--${kebab(name)}`
  };
  if (decl.short !== undefined)
    cli["short"] = `-${decl.short}`;
  if (decl.kind === "tristate")
    cli["off"] = `--no-${kebab(name)}`;
  const base = { description: decl.help, "x-cli": cli };
  switch (decl.kind) {
    case "boolean":
      return { ...base, type: "boolean", default: decl.negatable === true };
    case "tristate":
      return { ...base, type: "boolean" };
    case "count":
      return { ...base, type: "integer", minimum: 0, default: 0 };
    case "string":
      return {
        ...base,
        type: "string",
        ...decl.default !== undefined ? { default: decl.default } : {}
      };
    case "enum":
      return {
        ...base,
        type: "string",
        enum: [...decl.choices],
        ...decl.default !== undefined ? { default: decl.default } : {}
      };
    case "list":
      return {
        ...base,
        type: "array",
        items: { type: "string" },
        ...decl.default !== undefined ? { default: [...decl.default] } : {}
      };
  }
}
function inputSchema(flags, positionals = []) {
  const properties = {};
  const required = [];
  for (const [name, decl] of Object.entries(flags)) {
    properties[name] = flagSchema(name, decl);
    if ((decl.kind === "string" || decl.kind === "enum") && decl.required === true) {
      required.push(name);
    }
  }
  positionals.forEach((p, index) => {
    const one = { type: "string" };
    properties[p.name] = {
      ...p.variadic === true ? { type: "array", items: one } : one,
      ...p.help !== undefined ? { description: p.help } : {},
      "x-cli": { positional: index, ...p.variadic === true ? { variadic: true } : {} }
    };
    if (p.required === true)
      required.push(p.name);
  });
  properties["rest"] = {
    type: "array",
    items: { type: "string" },
    description: "words after --, passed through unparsed",
    "x-cli": { rest: true }
  };
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    properties,
    ...required.length > 0 ? { required } : {},
    additionalProperties: false
  };
}
function documentZod(output, kind, schemaVersion) {
  return object({ schemaVersion: literal(schemaVersion), kind: literal(kind) }).extend(output.shape);
}
function documentSchema(command, kind) {
  return toJSONSchema(documentZod(command.output, kind, command.schemaVersion ?? 1), {
    io: "input",
    unrepresentable: "any"
  });
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/command/help.js
var HelpEntrySchema = lazy(() => object({
  name: string2(),
  path: array(string2()),
  command: string2(),
  summary: string2(),
  group: boolean2(),
  runs: boolean2(),
  interactive: boolean2(),
  usage: string2().optional(),
  description: string2().optional(),
  flags: array(object({
    name: string2(),
    spelling: string2(),
    kind: _enum(["boolean", "tristate", "string", "enum", "list", "count"]),
    help: string2(),
    global: boolean2(),
    hidden: boolean2(),
    required: boolean2(),
    choices: array(string2()).optional(),
    default: unknown().optional()
  })).optional(),
  positionals: array(object({
    name: string2(),
    help: string2(),
    required: boolean2(),
    variadic: boolean2()
  })).optional(),
  exits: array(object({ code: number2().int(), meaning: string2() })).optional(),
  examples: array(string2()).optional(),
  commands: array(HelpEntrySchema).optional(),
  more: number2().int().optional()
}));
var UNIVERSAL_EXITS = [
  { code: EXIT3.ok, meaning: "the command did what it was asked" },
  { code: EXIT3.error, meaning: "a well-formed command failed against the state it found" },
  { code: EXIT3.usage, meaning: "the command cannot run as typed; fix the command line" },
  { code: EXIT_FAILURE3.missingTool, meaning: "a program the run needs is not installed" },
  {
    code: EXIT_FAILURE3.service,
    meaning: "a service refused the caller or gave an unusable answer"
  },
  { code: EXIT_FAILURE3.repository, meaning: "there is no repository or remote to work on" },
  { code: EXIT_FAILURE3.unreachable, meaning: "a service could not be reached; try again later" }
];
function spelling(name, decl) {
  const short = decl.short === undefined ? "" : `-${decl.short}, `;
  const long = kebab(name);
  switch (decl.kind) {
    case "boolean":
      return `${short}--${decl.negatable === true ? "no-" : ""}${long}`;
    case "tristate":
      return `${short}--${long}, --no-${long}`;
    case "count":
      return `${short}--${long}`;
    default:
      return `${short}--${long} <${decl.valueName ?? "value"}>`;
  }
}
function helpFlags(flags, global) {
  return Object.entries(flags).map(([name, decl]) => {
    const choices = decl.kind === "enum" ? [...decl.choices] : undefined;
    const def = decl.kind === "string" || decl.kind === "enum" || decl.kind === "list" ? decl.default : undefined;
    return {
      name,
      spelling: spelling(name, decl),
      kind: decl.kind,
      help: decl.help,
      global,
      hidden: decl.hidden === true,
      required: (decl.kind === "string" || decl.kind === "enum") && decl.required === true,
      ...choices !== undefined ? { choices } : {},
      ...def !== undefined ? { default: def } : {}
    };
  });
}
function positionalUsage(p) {
  const inner = p.variadic === true ? `${p.name}...` : p.name;
  return p.required === true ? `<${inner}>` : `[${inner}]`;
}
function helpEntry(node, scope, opts = {}) {
  const depth = opts.depth ?? 1;
  const full = opts.full === true;
  const command = [scope.appName, ...node.path].join(" ");
  const runs = node.command !== undefined;
  const entry = {
    name: node.name,
    path: [...node.path],
    command,
    summary: node.summary,
    group: node.group,
    runs,
    interactive: node.command !== undefined && isInteractive(node.command)
  };
  const children = node.children.filter((c) => full || !c.hidden);
  const cmd = node.command;
  const positionals = cmd?.positionals ?? [];
  if (cmd !== undefined) {
    const sub = children.length > 0 ? " [<command>]" : "";
    entry.usage = [
      command + sub,
      "[options]",
      ...positionals.map(positionalUsage),
      ...cmd.rest !== undefined ? [`[-- <${cmd.rest.name}>...]`] : []
    ].join(" ");
    entry.positionals = positionals.map((p) => ({
      name: p.name,
      help: p.help ?? "",
      required: p.required === true,
      variadic: p.variadic === true
    }));
  } else if (children.length > 0) {
    entry.usage = `${command} <command> [options]`;
  }
  const flags = [
    ...helpFlags(cmd?.flags ?? {}, false),
    ...helpFlags(scope.globals, true),
    ...node.path.length === 0 ? helpFlags(scope.rootFlags, true) : [],
    ...helpFlags(scope.builtins, true)
  ];
  entry.flags = full ? flags : flags.filter((f) => !f.hidden);
  if (full) {
    entry.exits = [
      ...UNIVERSAL_EXITS,
      ...Object.entries(cmd?.exits ?? {}).map(([code, meaning]) => ({
        code: Number(code),
        meaning
      }))
    ];
    if (cmd?.examples !== undefined) {
      entry.examples = cmd.examples.map((e) => `${scope.appName} ${e}`);
    }
  }
  const description = node.description ?? node.command?.description;
  if (full && description !== undefined)
    entry.description = description;
  if (children.length > 0) {
    if (depth > 0)
      entry.commands = children.map((c) => helpEntry(c, scope, { depth: depth - 1, full }));
    else
      entry.more = children.length;
  }
  return entry;
}
function commandRows(entries, indent) {
  const rows = [];
  for (const e of entries) {
    const more = e.more !== undefined ? ` (${e.more} command${e.more === 1 ? "" : "s"})` : "";
    rows.push({ term: `${indent}${e.name}`, text: e.summary + more });
    if (e.commands !== undefined)
      rows.push(...commandRows(e.commands, `${indent}  `));
  }
  return rows;
}
function renderHelp(entry, width, appName) {
  const parts = [`${entry.command} — ${entry.summary}`];
  if (entry.usage !== undefined)
    parts.push(`usage: ${entry.usage}`);
  if (entry.description !== undefined)
    parts.push(wrapText2(entry.description.trim(), width));
  if (entry.commands !== undefined && entry.commands.length > 0) {
    parts.push(`commands:
${columns2(commandRows(entry.commands, ""), width)}`);
  }
  if (entry.positionals !== undefined && entry.positionals.some((p) => p.help !== "")) {
    parts.push(`arguments:
${columns2(entry.positionals.map((p) => ({ term: p.name, text: p.help })), width)}`);
  }
  if (entry.flags !== undefined && entry.flags.length > 0) {
    const own = entry.flags.filter((f) => !f.global);
    const global = entry.flags.filter((f) => f.global);
    const row = (f) => {
      const extra = [
        f.choices !== undefined ? `one of ${f.choices.join(", ")}` : "",
        f.default !== undefined ? `default ${JSON.stringify(f.default)}` : "",
        f.required ? "required" : ""
      ].filter(Boolean);
      return {
        term: f.spelling,
        text: extra.length > 0 ? `${f.help} (${extra.join("; ")})` : f.help
      };
    };
    if (own.length > 0)
      parts.push(`options:
${columns2(own.map(row), width)}`);
    parts.push(`global options:
${columns2(global.map(row), width)}`);
  }
  if (entry.exits !== undefined) {
    parts.push(`exit codes:
${columns2(entry.exits.map((e) => ({ term: String(e.code), text: e.meaning })), width)}`);
  }
  if (entry.examples !== undefined && entry.examples.length > 0) {
    parts.push(`examples:
${entry.examples.map((e) => `  ${e}`).join(`
`)}`);
  }
  if (entry.description === undefined && entry.exits === undefined) {
    const target = [appName, "help", ...entry.path].join(" ");
    parts.push(wrapText2(`More: "${target} --all" shows every command, flag and exit code.`, width));
  }
  return `${parts.join(`

`)}
`;
}
function usageHint(entry, appName) {
  const target = [appName, "help", ...entry.path].join(" ");
  return `${entry.usage !== undefined ? `usage: ${entry.usage}
` : ""}See "${target}".
`;
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/command/error.js
var ErrorDocumentSchema = object({
  schemaVersion: literal(1),
  kind: literal("error"),
  code: string2(),
  message: string2(),
  exit: number2().int(),
  hint: string2().optional()
});
function errorDocument(code, message, exit, hint) {
  const trimmed = hint === undefined ? undefined : safe2(hint).trim();
  return {
    schemaVersion: 1,
    kind: "error",
    code,
    message: safe2(message),
    exit,
    ...trimmed !== undefined && trimmed !== "" ? { hint: trimmed } : {}
  };
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/version-text.js
function renderVersion2(name, version, json) {
  return json ? `${JSON.stringify({ schemaVersion: 1, kind: "version", name, version }, null, 2)}
` : `${name} ${version}
`;
}

// ../../../../@osdlc+cli-tool@0.23.0+bc34e166c9d057a7/node_modules/@osdlc/cli-tool/dist/command/app.js
var VERSION_FLAGS = {
  version: { kind: "boolean", help: "print the version and exit" }
};
function orderedChildren(group) {
  const entries = Object.entries(group.commands);
  const order = group.order ?? [];
  const rank = (name) => {
    const i = order.indexOf(name);
    return i === -1 ? order.length : i;
  };
  return entries.map((e, i) => ({ e, i })).sort((a, b) => rank(a.e[0]) - rank(b.e[0]) || a.i - b.i).map(({ e }) => e);
}
function place(name, path, node) {
  if (!isGroup(node)) {
    return {
      name,
      path,
      summary: node.summary,
      description: node.description,
      command: node,
      group: false,
      hidden: node.hidden === true,
      children: []
    };
  }
  return {
    name,
    path,
    summary: node.summary,
    description: node.description,
    command: node.default,
    group: true,
    hidden: node.hidden === true,
    children: orderedChildren(node).map(([word, child]) => place(word, [...path, word], child))
  };
}
function walk(node) {
  return [node, ...node.children.flatMap(walk)];
}
function valueTaking(flags) {
  const out = new Set;
  for (const [name, decl] of Object.entries(flags)) {
    if (decl.kind === "string" || decl.kind === "enum" || decl.kind === "list") {
      out.add(`--${kebab(name)}`);
      if (decl.short !== undefined)
        out.add(`-${decl.short}`);
    }
  }
  return out;
}
function kindOf(command, path, appName) {
  return command.kind ?? (path.length === 0 ? appName : path.join("-"));
}
function defineApp(spec) {
  const globals = spec.globals ?? {};
  const kit = commandKit({ globals });
  checkFlags(globals, "defineApp: global flag");
  const userRoot = "type" in spec.commands && spec.commands.type === "group" ? spec.commands : kit.group({ summary: spec.summary, commands: spec.commands });
  const scope = {
    appName: spec.name,
    globals,
    rootFlags: VERSION_FLAGS,
    builtins: BUILTIN_FLAGS
  };
  const builtinCommands = {};
  const placedRef = {};
  const findPlaced = (path) => {
    let node = placedRef.root;
    for (const word of path)
      node = node?.children.find((c) => c.name === word);
    return node;
  };
  const mustFind = (path) => {
    const found = findPlaced(path);
    if (found === undefined)
      throw new UsageError(`no command '${path.join(" ")}'`);
    return found;
  };
  const helpCommand = kit.command({
    summary: "show help for a command, as text or JSON",
    description: "Lists the top-level commands, or the command the words name. --depth expands that many levels " + "of subcommands, and --full adds the long description, hidden flags, exit codes and examples. " + "--all is both, for the whole tree.",
    positionals: [
      { name: "command", variadic: true, help: 'the words of a command, such as "config get"' }
    ],
    flags: {
      depth: {
        kind: "string",
        valueName: "n",
        help: 'levels of subcommands to expand, or "all" (default 1)'
      },
      full: {
        kind: "boolean",
        help: "include the long description, hidden flags, exit codes and examples"
      }
    },
    output: object({
      tool: object({ name: string2(), version: string2() }),
      help: HelpEntrySchema
    }),
    kind: "help",
    readOnly: true,
    run({ flags, positionals }) {
      let depth = 1;
      if (flags.depth === "all")
        depth = Number.POSITIVE_INFINITY;
      else if (flags.depth !== undefined) {
        if (!/^\d+$/.test(flags.depth))
          throw new UsageError('--depth needs a number or "all"');
        depth = Number(flags.depth);
      }
      const node = mustFind(positionals);
      return {
        tool: { name: spec.name, version: spec.version },
        help: helpEntry(node, scope, { depth, full: flags.full })
      };
    },
    text(output, ctx) {
      return renderHelp(output.help, ctx.width, spec.name);
    }
  });
  const schemaEntries = (path) => walk(mustFind(path)).map((node) => {
    const command = [spec.name, ...node.path].join(" ");
    const base = {
      path: [...node.path],
      command,
      summary: node.summary,
      group: node.group,
      interactive: node.command !== undefined && isInteractive(node.command)
    };
    if (node.command === undefined)
      return base;
    const flags = { ...node.command.flags, ...globals, ...BUILTIN_FLAGS };
    base.input = inputSchema(flags, node.command.positionals);
    const c = node.command;
    if (c.description !== undefined)
      base.description = c.description;
    if (c.readOnly === true)
      base.readOnly = true;
    if (c.destructive === true)
      base.destructive = true;
    base.exposure = c.exposure === "cli-only" ? "cli-only" : c.exposureOf !== undefined ? "by-input" : "all";
    if (!isInteractive(c)) {
      const kind = kindOf(c, node.path, spec.name);
      const schemaVersion = c.schemaVersion ?? 1;
      base.kind = kind;
      base.schemaVersion = schemaVersion;
      base.output = documentSchema(c, kind);
      if (c.items !== undefined)
        base.items = { ...c.items };
      if (c.events !== undefined) {
        base.events = {
          kind: c.events.kind,
          schema: toJSONSchema(documentZod(c.events.schema, c.events.kind, schemaVersion), {
            io: "input",
            unrepresentable: "any"
          })
        };
      }
    }
    return base;
  });
  const schemaCommand = kit.command({
    summary: "print each command's input and output JSON Schema",
    description: "Prints the command tree under the command the words name (the whole tree with none). Each " + "entry has the command's input schema, built from its flags and arguments, and the JSON Schema " + "of the document it prints under --json. The text form is the same JSON.",
    positionals: [{ name: "command", variadic: true, help: "the words of a command" }],
    output: object({
      tool: object({ name: string2(), version: string2() }),
      commands: array(object({
        path: array(string2()),
        command: string2(),
        summary: string2(),
        group: boolean2(),
        interactive: boolean2(),
        kind: string2().optional(),
        schemaVersion: number2().int().optional(),
        input: record(string2(), unknown()).optional(),
        output: record(string2(), unknown()).optional(),
        description: string2().optional(),
        readOnly: boolean2().optional(),
        destructive: boolean2().optional(),
        exposure: _enum(["all", "cli-only", "by-input"]).optional(),
        items: object({ field: string2(), kind: string2() }).optional(),
        events: object({ kind: string2(), schema: record(string2(), unknown()) }).optional()
      }))
    }),
    kind: "schema",
    readOnly: true,
    run({ positionals }) {
      return {
        tool: { name: spec.name, version: spec.version },
        commands: schemaEntries(positionals)
      };
    }
  });
  if (!Object.hasOwn(userRoot.commands, "help"))
    builtinCommands["help"] = helpCommand;
  if (!Object.hasOwn(userRoot.commands, "schema"))
    builtinCommands["schema"] = schemaCommand;
  const root = {
    ...userRoot,
    summary: spec.summary,
    ...spec.description !== undefined ? { description: spec.description } : {},
    ...spec.default !== undefined ? { default: spec.default } : {},
    commands: { ...userRoot.commands, ...builtinCommands }
  };
  placedRef.root = place(spec.name, [], root);
  const placedRoot = placedRef.root;
  const globalShorts = new Set(Object.values(globals).flatMap((d) => d.short ?? []));
  for (const node of walk(placedRoot)) {
    if (node.summary.trim() === "") {
      throw new Error(`defineApp: '${[spec.name, ...node.path].join(" ")}' has no summary`);
    }
    if (node.command === undefined)
      continue;
    for (const [key, decl] of Object.entries(node.command.flags ?? {})) {
      const where = [spec.name, ...node.path].join(" ");
      if (Object.hasOwn(globals, key)) {
        throw new Error(`defineApp: '${where}' declares '${key}', which is a global flag`);
      }
      if (decl.short !== undefined && globalShorts.has(decl.short)) {
        throw new Error(`defineApp: '${where}' declares -${decl.short}, which a global flag takes`);
      }
    }
  }
  const globalValueFlags = valueTaking({ ...globals, ...BUILTIN_FLAGS });
  const route = (argv) => {
    const dash = argv.indexOf("--");
    const head = dash === -1 ? [...argv] : argv.slice(0, dash);
    const rest = dash === -1 ? [] : argv.slice(dash + 1);
    let node = placedRoot;
    const kept = [];
    let i = 0;
    while (i < head.length) {
      let j = i;
      while (j < head.length && head[j].startsWith("-")) {
        j += globalValueFlags.has(head[j]) ? 2 : 1;
      }
      const word = head[j];
      const child = word === undefined ? undefined : node.children.find((c) => c.name === word);
      if (child === undefined)
        break;
      kept.push(...head.slice(i, j));
      node = child;
      i = j + 1;
    }
    return { node, words: [...kept, ...head.slice(i)], rest };
  };
  const run = async (argv, base) => {
    const { node, words, rest: afterDash } = route(argv);
    const command = node.command;
    const flags = {
      ...command?.flags,
      ...globals,
      ...node.path.length === 0 ? VERSION_FLAGS : {},
      ...BUILTIN_FLAGS
    };
    const scanned = scanWords(words, valueTaking(flags));
    const has = (word) => scanned.flags.includes(word);
    const wantsHelp = has("--help") || has("-h");
    const wantsJson = has("--json") || scanned.values.get("--output") === "json" || has("--output=json");
    const wantsJsonl = scanned.values.get("--output") === "jsonl" || has("--output=jsonl");
    const width = helpWidth2(base.terminal?.stdout === true ? base.terminal.columns : undefined);
    let errorMode = wantsJson ? "json" : wantsJsonl ? "jsonl" : "text";
    const fail = (code, message, exit, hint) => {
      base.io.stderr(`${renderError3(message, spec.name)}${safe2(hint ?? "")}`);
      if (errorMode !== "text") {
        const doc = errorDocument(code, message, exit, hint);
        base.io.stdout(`${JSON.stringify(doc, null, errorMode === "json" ? 2 : undefined)}
`);
      }
      return exit;
    };
    const usageFail = (message) => fail("usage", message, EXIT3.usage, usageHint(helpEntry(node, scope, { depth: 0 }), spec.name));
    const takesWords = (command?.positionals ?? []).length > 0;
    const stray = scanned.operands[0];
    if (stray !== undefined && node.children.length > 0 && !takesWords) {
      const names = node.children.filter((c) => !c.hidden).map((c) => c.name);
      const close = closestMatches2(stray, names);
      return usageFail(`unknown command '${[...node.path, stray].join(" ")}'${close.length > 0 ? `; did you mean ${close.join(", ")}?` : ""}`);
    }
    if (wantsHelp) {
      const all = has("--all");
      return run(["help", ...node.path, ...all ? ["--all"] : [], ...wantsJson ? ["--json"] : []], base);
    }
    if (node.path.length === 0 && has("--version")) {
      base.io.stdout(renderVersion2(spec.name, spec.version, wantsJson));
      return EXIT3.ok;
    }
    if (command === undefined) {
      const message = `'${[spec.name, ...node.path].join(" ")}' needs a command`;
      if (errorMode !== "text")
        return usageFail(message);
      base.io.stderr(`${spec.name}: ${message}

${renderHelp(helpEntry(node, scope), width, spec.name)}`);
      return EXIT3.usage;
    }
    const cli = defineCli2({
      name: [spec.name, ...node.path].join(" "),
      summary: node.summary,
      flags,
      positionals: [...command.positionals ?? []],
      autoHelp: false
    });
    const required = (command.positionals ?? []).filter((p) => p.required === true).length;
    let parsed = cli.parse(words, base.io);
    let taken = 0;
    while (parsed.status === "error" && parsed.message.startsWith("missing required argument") && taken < Math.min(required, afterDash.length)) {
      taken += 1;
      parsed = cli.parse([...words, "--", ...afterDash.slice(0, taken)], base.io);
    }
    const rest = afterDash.slice(parsed.status === "ok" ? taken : 0);
    if (parsed.status === "help")
      return EXIT3.ok;
    if (parsed.status === "error")
      return usageFail(parsed.message);
    const values = parsed.values;
    if (values.all && command !== helpCommand) {
      return usageFail('--all goes with --help: "--help --all"');
    }
    const both = values.json && values.output !== undefined && values.output !== "json";
    if (both)
      return usageFail(`--json and --output ${values.output} ask for different forms`);
    const mode = values.json ? "json" : values.output ?? "text";
    errorMode = mode;
    const json = mode !== "text";
    const own = {};
    const globalValues = {};
    for (const key of Object.keys(command.flags ?? {}))
      own[key] = values[key];
    for (const key of Object.keys(globals))
      globalValues[key] = values[key];
    if (values.all)
      Object.assign(own, { depth: "all", full: true });
    const commandName = [spec.name, ...node.path].join(" ");
    if (isInteractive(command) && json) {
      return usageFail(`'${commandName}' is interactive and has no JSON form`);
    }
    if (!isInteractive(command) && mode === "jsonl") {
      if (command.items === undefined && command.events === undefined) {
        return usageFail(`'${commandName}' prints one document; use --json`);
      }
    }
    const ctx = {
      ...base,
      app,
      path: node.path,
      globals: globalValues,
      json,
      output: mode,
      surface: "cli",
      signal: base.signal ?? new AbortController().signal,
      color: colorEnabled2(base, { json }),
      width,
      warn: (message) => base.io.stderr(`${spec.name}: warning: ${safe2(message)}
`),
      note: (message) => base.io.stderr(`${spec.name}: ${safe2(message)}
`),
      emit: noEvents(commandName)
    };
    const input = { flags: own, globals: globalValues, positionals: parsed.positionals, rest };
    try {
      if (isInteractive(command))
        return await command.run(input, ctx) ?? EXIT3.ok;
      const events = command.events;
      if (events !== undefined) {
        ctx.emit = (event) => {
          const line = eventLine(command, event, commandName);
          if (mode === "jsonl")
            base.io.stdout(`${JSON.stringify(line)}
`);
          else if (mode === "text" && events.text !== undefined)
            base.io.stdout(events.text(event));
        };
      }
      const { output, exit, doc } = await execute(command, node.path, input, ctx);
      if (mode === "json")
        base.io.stdout(`${JSON.stringify(doc, null, 2)}
`);
      else if (mode === "jsonl") {
        if (command.items !== undefined) {
          const list = output[command.items.field];
          for (const item of list) {
            const line = envelope(item, doc.schemaVersion, command.items.kind);
            base.io.stdout(`${JSON.stringify(line)}
`);
          }
        } else
          base.io.stdout(`${JSON.stringify(doc)}
`);
      } else if (command.text !== undefined)
        base.io.stdout(command.text(output, ctx));
      else
        base.io.stdout(`${JSON.stringify(output, null, 2)}
`);
      return exit;
    } catch (err) {
      if (err instanceof UsageError)
        return usageFail(err.message);
      if (err instanceof CommandError) {
        return fail(err.code, err.message, err.exit, err.hint !== undefined ? `${err.hint}
` : "");
      }
      if (err instanceof NotInteractiveError3)
        return fail("not-interactive", err.message, err.exit);
      const failure = failureOf3(err);
      if (failure !== null) {
        base.io.stderr(renderFailure3(failure, spec.name));
        if (errorMode !== "text") {
          const doc = errorDocument(failure.kind, failure.message, exitCodeFor3(failure), failure.hint);
          base.io.stdout(`${JSON.stringify(doc, null, errorMode === "json" ? 2 : undefined)}
`);
        }
        return exitCodeFor3(failure);
      }
      return fail("error", err instanceof Error ? err.message : String(err), EXIT3.error);
    }
  };
  const eventLine = (command, event, name) => {
    const events = command.events;
    const line = envelope(event, command.schemaVersion ?? 1, events.kind);
    if (spec.checkOutput === true) {
      const checked = documentZod(events.schema, events.kind, line.schemaVersion).safeParse(line);
      if (!checked.success) {
        throw new Error(`'${name}' event does not match its schema: ${checked.error.message}`);
      }
    }
    return line;
  };
  const execute = async (command, path, input, ctx) => {
    const result = await command.run(input, ctx);
    const output = isOutcome(result) ? result.output : result;
    const exit = isOutcome(result) ? result.exit : EXIT3.ok;
    const kind = kindOf(command, path, spec.name);
    const doc = envelope(output, command.schemaVersion ?? 1, kind);
    if (spec.checkOutput === true) {
      const checked = documentZod(command.output, kind, doc.schemaVersion).safeParse(doc);
      if (!checked.success) {
        throw new Error(`'${[spec.name, ...path].join(" ")}' output does not match its schema: ${checked.error.message}`);
      }
    }
    return { output, exit, doc };
  };
  const call = async (path, args, base, options) => {
    const node = findPlaced(path);
    const name = [spec.name, ...path].join(" ");
    const command = node?.command;
    if (node === undefined || command === undefined) {
      return { status: "refused", reason: "not-found", message: `no command '${name}'` };
    }
    if (isInteractive(command)) {
      return { status: "refused", reason: "interactive", message: `'${name}' is interactive` };
    }
    const cliOnly = () => ({
      status: "refused",
      reason: "cli-only",
      message: `'${name}' runs from the command line only`
    });
    if (command.exposure === "cli-only" && options.allowCliOnly !== true)
      return cliOnly();
    let stderr = "";
    const capture = (text) => {
      stderr += text;
    };
    const failed = (code, exit, message, hint) => ({
      status: "error",
      exit,
      code,
      message: safe2(message),
      ...hint !== undefined ? { hint: safe2(hint) } : {},
      stderr
    });
    const usageFailed = (message) => ({
      status: "error",
      exit: EXIT3.usage,
      code: "usage",
      message: safe2(message),
      usage: true,
      stderr
    });
    try {
      const own = inputFromArgs(command.flags ?? {}, command.positionals ?? [], args);
      const fixed = inputFromArgs(globals, [], stripUndefined(options.globals ?? {}));
      const input = { ...own, globals: fixed.flags };
      if (command.exposureOf?.(input) === "cli-only" && options.allowCliOnly !== true) {
        return cliOnly();
      }
      const ctx = {
        cwd: base.cwd,
        env: base.env,
        io: { stdout: capture, stderr: capture },
        app,
        path: node.path,
        globals: input.globals,
        json: true,
        output: "json",
        surface: options.surface,
        signal: options.signal ?? base.signal ?? new AbortController().signal,
        color: false,
        width: helpWidth2(undefined),
        warn: (message) => capture(`${spec.name}: warning: ${safe2(message)}
`),
        note: (message) => capture(`${spec.name}: ${safe2(message)}
`),
        emit: command.events === undefined ? noEvents(name) : (event) => options.onEvent?.(eventLine(command, event, name))
      };
      const { exit, doc } = await execute(command, node.path, input, ctx);
      return { status: "ok", exit, document: doc, stderr };
    } catch (err) {
      if (err instanceof UsageError)
        return usageFailed(err.message);
      if (err instanceof CommandError)
        return failed(err.code, err.exit, err.message, err.hint);
      if (err instanceof NotInteractiveError3)
        return failed("not-interactive", err.exit, err.message);
      const failure = failureOf3(err);
      if (failure !== null) {
        return failed(failure.kind, exitCodeFor3(failure), failure.message, failure.hint);
      }
      return failed("error", EXIT3.error, err instanceof Error ? err.message : String(err));
    }
  };
  const app = {
    name: spec.name,
    version: spec.version,
    summary: spec.summary,
    run,
    main: run,
    call,
    argsSchema(path) {
      const node = findPlaced(path);
      if (node?.command === undefined)
        throw new Error(`no command '${path.join(" ")}'`);
      return inputSchema(node.command.flags ?? {}, node.command.positionals);
    },
    help(path = [], opts = {}) {
      const node = findPlaced(path);
      if (node === undefined)
        throw new Error(`no command '${path.join(" ")}'`);
      return helpEntry(node, scope, opts);
    },
    helpText(path = [], opts = {}) {
      return renderHelp(this.help(path, opts), opts.width ?? 80, spec.name);
    },
    schema(path = []) {
      return schemaEntries(path);
    },
    documentSchema(path) {
      const node = findPlaced(path);
      if (node?.command === undefined || isInteractive(node.command)) {
        throw new Error(`'${[spec.name, ...path].join(" ")}' is not a data command`);
      }
      return documentSchema(node.command, kindOf(node.command, path, spec.name));
    },
    documentContract(path) {
      const node = findPlaced(path);
      if (node?.command === undefined || isInteractive(node.command)) {
        throw new Error(`'${[spec.name, ...path].join(" ")}' is not a data command`);
      }
      const kind = kindOf(node.command, path, spec.name);
      return documentZod(node.command.output, kind, node.command.schemaVersion ?? 1);
    },
    paths() {
      return walk(placedRoot).filter((n) => n.command !== undefined).map((n) => [...n.path]);
    }
  };
  return app;
}
function scanWords(words, valueFlags) {
  const flags = [];
  const values = new Map;
  const operands = [];
  for (let i = 0;i < words.length; i++) {
    const word = words[i];
    if (!word.startsWith("-") || word === "-") {
      operands.push(word);
      continue;
    }
    flags.push(word);
    if (valueFlags.has(word) && i + 1 < words.length) {
      values.set(word, words[i + 1]);
      i += 1;
    }
  }
  return { flags, values, operands };
}
function envelope(fields, schemaVersion, kind) {
  return Object.assign({ schemaVersion, kind }, fields, { schemaVersion, kind });
}
function noEvents(name) {
  return () => {
    throw new Error(`'${name}' declares no events; it cannot emit one`);
  };
}
function stripUndefined(values) {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined));
}
// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/version.generated.js
var VERSION = "0.2.2";

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/sync.js
import { spawnSync } from "node:child_process";
import { accessSync as accessSync2, constants as constants2, mkdtempSync, readFileSync, rmSync, statSync as statSync2, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as join2 } from "node:path";

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/result.js
function runFailed(result, isAnswer = () => false) {
  if (result.neverExited === true || result.outputIncomplete === true)
    return true;
  return result.exitCode !== 0 && !isAnswer(result);
}
function stderrOrError(result) {
  return result.stderr.trim() || (result.error?.trim() ?? "");
}
function failureText(result, opts = {}) {
  const stderr = stderrOrError(result);
  const stdout = result.stdout.toString().trim();
  if (opts.both === true)
    return [stderr, stdout].filter(Boolean).join(`
`);
  return stderr || stdout || `exit ${result.exitCode}`;
}
function firstLine(text, fallback = "") {
  return text.split(`
`).map((l) => l.trim()).find((l) => l !== "") ?? fallback;
}

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/failure.js
function classifyFailure(result, context = {}) {
  const ok = context.okExitCodes ?? [0];
  if (result.neverExited !== true && ok.includes(result.exitCode))
    return null;
  return buildFailure(result, context);
}
function classifyFailed(failed, options) {
  const context = { binary: options.binary, argv: failed.argv };
  const failure = failed.binary === undefined ? classifyFailure(failed.result, context) ?? failed.failure : failed.failure;
  const base = { ...failure, cause: failed };
  if (failure.kind === "not-installed" && options.installHint !== undefined) {
    return { ...base, hint: options.installHint };
  }
  return base;
}
function buildFailure(result, context) {
  const { binary } = context;
  const subject = binary === undefined ? "The command" : `\`${binary}\``;
  const base = {
    binary,
    argv: [...context.argv ?? []],
    exitCode: result.neverExited === true ? null : result.exitCode,
    ...result.signal === undefined ? {} : { signal: result.signal }
  };
  const error = result.error ?? "";
  const detail = error === "" ? undefined : error;
  const make = (kind, message, extra) => ({
    kind,
    message,
    ...extra === undefined ? {} : { detail: extra },
    ...base
  });
  if (result.neverExited === true) {
    switch (result.reason) {
      case "spawn":
        return spawnFailure(error, subject, make);
      case "timeout":
        return make("timeout", `${subject} timed out and was stopped.`, detail);
      case "output":
        return make("output-cap", `${subject} wrote more output than allowed and was stopped.`, detail);
      case "abort":
        return make("aborted", `${subject} was stopped before it finished.`, detail);
      case "signal":
        return make("signal", result.signal ? `${subject} was ended by ${result.signal}.` : `${subject} was ended by a signal.`, detail);
      default:
        return make("spawn", `${subject} did not run.`, detail);
    }
  }
  const full = failureText(withStreams(result), { both: true });
  const first = firstLine(failureText(withStreams(result)), `exit ${result.exitCode}`);
  return make("exit", first, full === "" ? undefined : full);
}
function spawnFailure(error, subject, make) {
  const detail = error === "" ? undefined : error;
  if (/: cwd /.test(error)) {
    const dir = /cwd ("(?:[^"\\]|\\.)*")/.exec(error)?.[1];
    if (/\bEACCES: cwd /.test(error)) {
      return make("bad-cwd", dir === undefined ? "The working directory cannot be entered: permission denied." : `The working directory ${dir} cannot be entered: permission denied.`, detail);
    }
    return make("bad-cwd", dir === undefined ? "The working directory is missing or is not a directory." : `The working directory ${dir} is missing or is not a directory.`, detail);
  }
  if (/\bENOENT\b|Executable not found in \$PATH/.test(error)) {
    return make("not-installed", `${subject} is not installed or not on PATH.`, detail);
  }
  if (/\b(EACCES|EPERM|ENOEXEC)\b/.test(error)) {
    return make("not-executable", `${subject} cannot be run: permission denied or not an executable.`, detail);
  }
  return make("spawn", `${subject} could not be started.`, detail);
}
function withStreams(result) {
  return {
    exitCode: result.exitCode,
    stdout: result.stdout?.toString() ?? "",
    stderr: result.stderr ?? "",
    error: result.error
  };
}

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/quote.js
var INERT = /^[A-Za-z0-9_@%+=:,./-]+$/;
function shellQuote(word) {
  if (INERT.test(word))
    return word;
  return quoted(word);
}
function shellJoin(argv) {
  return argv.map((w, i) => i === 0 && w.includes("=") ? quoted(w) : shellQuote(w)).join(" ");
}
function quoted(word) {
  return `'${word.replace(/['\\]/g, (c) => c === "'" ? `'\\''` : `'\\\\'`)}'`;
}
var CMD_META = /[()[\]%!^"`<>&|;, *?]/g;
function cmdArg(arg, doubleEscape = false) {
  const msvcrt = `"${arg.replace(/(\\*)"/g, "$1$1\\\"").replace(/(\\*)$/, "$1$1")}"`;
  const once = msvcrt.replace(CMD_META, "^$&");
  return doubleEscape ? once.replace(CMD_META, "^$&") : once;
}
function cmdCommand(command) {
  return command.replace(CMD_META, "^$&");
}

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/which.js
import { accessSync, constants, statSync } from "node:fs";
import { posix, resolve as resolve2, win32 } from "node:path";
var DEFAULT_PATHEXT = ".COM;.EXE;.BAT;.CMD";
function which(binary, opts = {}) {
  const cwd = opts.cwd ?? process.cwd();
  if (binary === "")
    return;
  const platform = opts.platform ?? process.platform;
  if (opts.absolutePathOnly === true && !hasSeparator(binary, platform)) {
    const windows = platform === "win32";
    const candidates = absolutePathCandidates(binary, {
      path: envOverride(opts.env, "PATH", platform),
      pathext: envOverride(opts.env, "PATHEXT", platform),
      platform
    });
    for (const candidate of candidates) {
      const found = windows ? file(candidate) : executable(candidate);
      if (found !== undefined)
        return found;
    }
    return;
  }
  if (platform === "win32")
    return whichWindows(binary, cwd, opts.env);
  if (binary.includes("/"))
    return executable(resolve2(cwd, binary));
  const path = envOverride(opts.env, "PATH", platform);
  for (const dir of (path ?? "/usr/bin:/bin").split(":")) {
    const found = executable(resolve2(cwd, dir, binary));
    if (found !== undefined)
      return found;
  }
  return;
}
function whichWindows(binary, cwd, env) {
  const names = pathextSuffixes(binary, envOverride(env, "PATHEXT", "win32")).map((suffix) => binary + suffix);
  const dirs = /[\\/]/.test(binary) ? [""] : windowsPathDirs(envOverride(env, "PATH", "win32") ?? "").filter((d) => d !== "");
  for (const dir of dirs) {
    for (const name of names) {
      const found = file(resolve2(cwd, dir, name));
      if (found !== undefined)
        return found;
    }
  }
  return;
}
function envOverride(env, name, platform) {
  if (platform !== "win32")
    return env !== undefined && name in env ? env[name] : process.env[name];
  if (env !== undefined) {
    const key = Object.keys(env).find((k) => k.toUpperCase() === name);
    if (key !== undefined)
      return env[key];
  }
  return process.env[name];
}
function executable(p) {
  try {
    accessSync(p, constants.X_OK);
    return statSync(p).isFile() ? p : undefined;
  } catch {
    return;
  }
}
function file(p) {
  try {
    return statSync(p).isFile() ? p : undefined;
  } catch {
    return;
  }
}
function absolutePathCandidates(binary, opts) {
  const platform = opts.platform ?? process.platform;
  const windows = platform === "win32";
  if (binary === "" || hasSeparator(binary, platform))
    return [];
  const path = opts.path ?? (windows ? undefined : "/usr/bin:/bin");
  if (path === undefined)
    return [];
  const suffixes = windows ? pathextSuffixes(binary, opts.pathext) : [""];
  const join = windows ? win32.join : posix.join;
  const out = [];
  for (const dir of windows ? windowsPathDirs(path) : path.split(":")) {
    if (!isAbsoluteEntry(dir, windows))
      continue;
    for (const suffix of suffixes)
      out.push(join(dir, binary + suffix));
  }
  return out;
}
function pathextSuffixes(binary, pathext) {
  const exts = (pathext || DEFAULT_PATHEXT).split(";").filter((e) => e !== "");
  const lower = binary.toLowerCase();
  return exts.some((e) => lower.endsWith(e.toLowerCase())) ? [""] : exts;
}
function windowsPathDirs(path) {
  return path.split(";").map(unquoted);
}
function unquoted(entry) {
  return /^".*"$/.test(entry) ? entry.slice(1, -1) : entry;
}
function hasSeparator(binary, platform) {
  return binary.includes("/") || platform === "win32" && binary.includes("\\");
}
function isAbsoluteEntry(dir, windows) {
  if (!windows)
    return dir.startsWith("/");
  return /^[a-z]:[\\/]/i.test(dir) || dir.startsWith("\\\\") || dir.startsWith("//");
}

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/spawn-plan.js
function spawnPlan(binary, argv, opts) {
  const platform = opts.platform ?? process.platform;
  if (platform !== "win32")
    return { file: binary, args: [...argv] };
  const resolved = which(binary, { cwd: opts.cwd, env: opts.env, platform });
  if (resolved === undefined)
    return { refusal: `spawn ${binary} ENOENT` };
  if (!/\.(cmd|bat)$/i.test(resolved))
    return { file: resolved, args: [...argv] };
  const broken = argv.findIndex((a) => /[\r\n]/.test(a));
  if (broken !== -1) {
    return {
      refusal: `spawn ${binary} EINVAL: argv[${broken}] holds a line break, which cmd.exe cannot pass to a batch file`
    };
  }
  const percent = argv.findIndex((a) => a.includes("%"));
  if (percent !== -1) {
    return {
      refusal: `spawn ${binary} EINVAL: argv[${percent}] holds a %, which cmd.exe would expand inside a batch file; pass it through an environment variable or a file instead`
    };
  }
  if (resolved.includes("%")) {
    return {
      refusal: `spawn ${binary} EINVAL: the batch file path ${JSON.stringify(resolved)} holds a %, which cmd.exe would expand`
    };
  }
  const line = [cmdCommand(resolved), ...argv.map((a) => cmdArg(a, true))].join(" ");
  return {
    file: opts.comspec ?? process.env["ComSpec"] ?? "cmd.exe",
    args: ["/d", "/v:off", "/s", "/c", `"${line}"`],
    windowsVerbatimArguments: true
  };
}
function planOptions(plan) {
  return plan.windowsVerbatimArguments === true ? { windowsVerbatimArguments: true } : {};
}

// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/sync.js
function mergedEnv(opts) {
  const env = { ...process.env };
  if (process.platform === "win32" && opts.env !== undefined) {
    const names = new Set(Object.keys(opts.env).map((k) => k.toUpperCase()));
    for (const key of Object.keys(env))
      if (names.has(key.toUpperCase()))
        delete env[key];
  }
  Object.assign(env, opts.env);
  for (const [key, value] of Object.entries(env))
    if (value === undefined)
      delete env[key];
  return { env };
}
var MAX_TIMER_MS = 2 ** 31 - 1;
function normalizeTimeout(timeoutMs) {
  if (timeoutMs === undefined)
    return;
  return timerMs("timeoutMs", timeoutMs, "positive");
}
var DEFAULT_SYNC_OUTPUT_CAP = 256 * 1024 * 1024;
function normalizeOutputCap(maxOutputBytes) {
  if (maxOutputBytes === undefined || maxOutputBytes === Infinity)
    return maxOutputBytes;
  if (typeof maxOutputBytes !== "number") {
    throw new TypeError(`maxOutputBytes must be a number, got ${typeof maxOutputBytes}`);
  }
  if (!(maxOutputBytes > 0)) {
    throw new RangeError(`maxOutputBytes must be a positive number or Infinity, got ${maxOutputBytes}`);
  }
  return Math.ceil(maxOutputBytes);
}
function utf8Prefix(buf, max) {
  if (buf.length <= max)
    return buf;
  let end = max;
  let lead = end;
  while (lead > 0 && lead > end - 4 && (buf[lead - 1] & 192) === 128)
    lead--;
  if (lead > 0) {
    const b = buf[lead - 1];
    const len = b >= 240 ? 4 : b >= 224 ? 3 : b >= 192 ? 2 : 1;
    if (len > 1 && lead - 1 + len > end)
      end = lead - 1;
  }
  return buf.subarray(0, end);
}
function timerMs(name, ms, min) {
  if (ms === Infinity)
    return;
  if (typeof ms !== "number")
    throw new TypeError(`${name} must be a number, got ${typeof ms}`);
  if (min === "positive" ? !(ms > 0) : !(ms >= 0)) {
    const allowed = min === "positive" ? "a positive number" : "0 or more";
    throw new RangeError(`${name} must be ${allowed} or Infinity, got ${ms}`);
  }
  return Math.min(Math.ceil(ms), MAX_TIMER_MS);
}
function cwdError(spawnName, binary, argv, opts) {
  let problem;
  const denied = "EACCES: cwd %s cannot be entered";
  try {
    if (!statSync2(opts.cwd).isDirectory())
      problem = "ENOTDIR: cwd %s is not a directory";
    else if (canEnter(opts.cwd))
      return;
    else
      problem = denied;
  } catch (e) {
    const code = e.code;
    if (code === "EACCES")
      problem = denied;
    else if (code !== "ENOENT" && code !== "ENOTDIR")
      return;
    else
      problem = "ENOENT: cwd %s does not exist";
  }
  assertNoNulByte(binary, argv, opts.env);
  return `${spawnName} ${problem.replace("%s", JSON.stringify(opts.cwd))}`;
}
function canEnter(dir) {
  try {
    accessSync2(dir, constants2.X_OK);
    return true;
  } catch {
    return false;
  }
}
function assertNoNulByte(binary, argv, env) {
  const values = [
    ["binary", binary],
    ...argv.map((a, i) => [`argv[${i}]`, a]),
    ...Object.entries(env ?? {}).flatMap(([k, v]) => [
      [`env key ${JSON.stringify(k)}`, k],
      [`env.${k}`, v ?? ""]
    ])
  ];
  for (const [name, value] of values) {
    if (typeof value !== "string" || !value.includes("\x00"))
      continue;
    const e = new TypeError(`${name} must not contain a NUL byte`);
    e.code = "ERR_INVALID_ARG_VALUE";
    throw e;
  }
}
function spawnFailure2(message) {
  return {
    exitCode: 1,
    neverExited: true,
    reason: "spawn",
    stdout: "",
    stderr: "",
    error: message
  };
}
function syncStop(proc) {
  const signal = proc.signal ?? undefined;
  const sig = signal === undefined ? {} : { signal };
  const code = proc.error?.code;
  if (code === "ETIMEDOUT")
    return { reason: "timeout", ...sig };
  if (code === "ENOBUFS")
    return { reason: "output", ...sig };
  if (signal !== undefined)
    return { reason: "signal", signal };
  return { reason: "spawn" };
}

class CommandFailed extends FailureError {
  binary;
  argv;
  result;
  get detail() {
    return failureText(this.result, { both: true });
  }
  constructor(argv, result, binary) {
    super(buildFailure(result, { binary, argv }));
    const stderr = stderrOrError(result);
    const command = binary === undefined ? argv : [binary, ...argv];
    this.message = `command failed (exit ${result.exitCode}): ${shellJoin(command)}` + (stderr ? `
${stderr}` : "");
    this.name = "CommandFailed";
    this.binary = binary;
    this.argv = argv;
    this.result = decodedResult(result);
  }
}
function isCommandFailed(error) {
  if (typeof error !== "object" || error === null)
    return false;
  const e = error;
  return isFailure(e.failure) && Array.isArray(e.argv) && typeof e.result === "object" && e.result !== null;
}
var CHILD_STDIO_CORRUPTED = process.versions["bun"] !== undefined && process.env["NODE_ENV"] === "test";
function fromSpawnSync(proc, stdout, stderr) {
  const code = proc.error?.code;
  return {
    exitCode: proc.status ?? 1,
    ...proc.status == null ? { neverExited: true, ...syncStop(proc) } : {},
    ...proc.status != null && (code === "ETIMEDOUT" || code === "ENOBUFS") ? { outputIncomplete: true } : {},
    stdout,
    stderr,
    ...proc.error ? { error: proc.error.message } : {}
  };
}
function runViaChildRedirect(binary, argv, opts, timeoutMs, bytes) {
  const { env } = mergedEnv(opts);
  if (which(binary, { cwd: opts.cwd, env: { PATH: env["PATH"] } }) === undefined) {
    return emptyStdout(spawnFailure2(`spawnSync ${binary} ENOENT`), bytes);
  }
  const dir = mkdtempSync(join2(tmpdir(), "command-seam-"));
  try {
    const inFile = join2(dir, "in");
    const outFile = join2(dir, "out");
    const errFile = join2(dir, "err");
    writeFileSync(inFile, opts.input ?? "");
    const proc = spawnSync("/bin/sh", [
      "-c",
      'i="$1"; o="$2"; e="$3"; shift 3; exec "$@" <"$i" >"$o" 2>"$e"',
      "sh",
      inFile,
      outFile,
      errFile,
      binary,
      ...argv
    ], {
      cwd: opts.cwd,
      timeout: timeoutMs,
      killSignal: "SIGKILL",
      env
    });
    const readOrEmpty = (p) => {
      try {
        return readFileSync(p);
      } catch {
        return Buffer.alloc(0);
      }
    };
    const stdout = readOrEmpty(outFile);
    return fromSpawnSync(proc, bytes ? stdout : stdout.toString(), readOrEmpty(errFile).toString());
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
function spawnRunner(binary, options = {}) {
  return {
    binary,
    run: (argv, opts) => runSync(binary, argv, opts, false, options)
  };
}
function lookupBinary(binary, options, opts) {
  if (options.absolutePathOnly !== true || hasSeparator(binary, process.platform))
    return binary;
  return which(binary, { env: opts.env, absolutePathOnly: true });
}
function notOnAbsolutePath(spawnName, binary) {
  return `${spawnName} ${binary} ENOENT: not found on an absolute PATH entry`;
}
function prepareSpawn(spawnName, binary, argv, opts, options) {
  const target = lookupBinary(binary, options, opts);
  if (target === undefined)
    return { refusal: notOnAbsolutePath(spawnName, binary) };
  const cwdMessage = cwdError(`${spawnName} ${target}`, target, argv, opts);
  if (cwdMessage !== undefined)
    return { refusal: cwdMessage };
  const plan = spawnPlan(target, argv, opts);
  return "refusal" in plan ? plan : { target, plan };
}
function spawnRunnerBytes(binary, options = {}) {
  return {
    binary,
    run: (argv, opts) => runSync(binary, argv, opts, true, options)
  };
}
function runSync(binary, argv, opts, bytes, options) {
  const timeoutMs = normalizeTimeout(opts.timeoutMs);
  const cap = normalizeOutputCap(opts.maxOutputBytes) ?? DEFAULT_SYNC_OUTPUT_CAP;
  const prepared = prepareSpawn("spawnSync", binary, argv, opts, options);
  if ("refusal" in prepared)
    return emptyStdout(spawnFailure2(prepared.refusal), bytes);
  const { target, plan } = prepared;
  if (CHILD_STDIO_CORRUPTED)
    return runViaChildRedirect(target, argv, opts, timeoutMs, bytes);
  const proc = spawnSync(plan.file, plan.args, {
    ...planOptions(plan),
    cwd: opts.cwd,
    maxBuffer: cap,
    timeout: timeoutMs,
    killSignal: "SIGKILL",
    input: opts.input,
    ...mergedEnv(opts)
  });
  const text = (b) => b == null ? "" : (b.length > cap ? utf8Prefix(b, cap) : b).toString();
  const capped = proc.error?.code === "ENOBUFS";
  const stderr = capped ? text(proc.stderr) : proc.stderr?.toString() ?? "";
  if (bytes) {
    const out = proc.stdout ?? Buffer.alloc(0);
    return fromSpawnSync(proc, out.length > cap ? out.subarray(0, cap) : out, stderr);
  }
  return fromSpawnSync(proc, capped ? text(proc.stdout) : proc.stdout?.toString() ?? "", stderr);
}
function emptyStdout(result, bytes) {
  return bytes ? { ...result, stdout: Buffer.alloc(0) } : result;
}
function decodedResult(result) {
  const { stdout } = result;
  return typeof stdout === "string" ? result : { ...result, stdout: stdout.toString() };
}
// ../../../../@osdlc+command-seam@0.16.0+e154a6929a67600d/node_modules/@osdlc/command-seam/dist/facade.js
function methodFacade(client, wrap) {
  return new Proxy(client, {
    get(target, prop) {
      const value = Reflect.get(target, prop);
      if (typeof value !== "function")
        return value;
      const method = value;
      const name = String(prop);
      return (...args) => wrap(() => method.apply(target, args), name);
    }
  });
}
function tryMethods(client, recognize) {
  return methodFacade(client, (call) => {
    try {
      return ok(call());
    } catch (error) {
      const failure = recognize(error);
      if (failure !== null)
        return err(failure);
      throw error;
    }
  });
}
function notAnOption(value, reject) {
  if (value.startsWith("-"))
    throw reject(value);
  return value;
}
// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/error.js
class CodeStatsError extends Error {
  kind;
  failure;
  constructor(message, options = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = "CodeStatsError";
    this.kind = options.kind ?? "failed";
    this.failure = options.failure ?? null;
  }
}
function guardCommand(what, fn, tool = "git") {
  try {
    return fn();
  } catch (e) {
    const failure = e instanceof CodeStatsError ? null : failureOf3(e);
    if (failure === null)
      throw e;
    if (tool === "git" && failure.kind === "not-installed") {
      throw new CodeStatsError("git is not installed, or not on PATH", {
        kind: "needs-git",
        cause: e,
        failure
      });
    }
    throw new CodeStatsError(`${what}: ${failure.message}`, { cause: e, failure });
  }
}
function commandError(what, result, binary = "git") {
  const failure = classifyFailure(result, { binary });
  const why = failure === null || failure.kind === "exit" ? firstLine(stderrOrError(result), `exit ${result.exitCode}`) : failure.message;
  return new CodeStatsError(`${what}: ${why}`, { failure });
}
function commandFailedOf(e) {
  if (isCommandFailed(e))
    return e;
  const cause = typeof e === "object" && e !== null ? e.failure?.cause : null;
  return isCommandFailed(cause) ? cause : null;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/git/change.js
function parseChangeSpec(text) {
  const trimmed = text.trim();
  if (/^#?\d+$/.test(trimmed)) {
    const number = Number(trimmed.replace("#", ""));
    if (!Number.isSafeInteger(number) || number <= 0) {
      throw new CodeStatsError(`not a PR number: '${text}'`, { kind: "bad-input" });
    }
    return { kind: "pr", number };
  }
  const three = trimmed.indexOf("...");
  if (three >= 0) {
    return pair("merge-base", trimmed.slice(0, three), trimmed.slice(three + 3), text);
  }
  const two = trimmed.indexOf("..");
  if (two >= 0)
    return pair("range", trimmed.slice(0, two), trimmed.slice(two + 2), text);
  if (trimmed === "")
    throw new CodeStatsError("an empty change", { kind: "bad-input" });
  return { kind: "merge-base", base: trimmed, head: "HEAD" };
}
function changeSpecFrom(selectors) {
  const pr = selectors.pr ?? null;
  const base = selectors.base ?? null;
  const head = selectors.head ?? null;
  const worktree = selectors.worktree === true;
  const bad = (message) => new CodeStatsError(message, { kind: "bad-input" });
  if (pr !== null && (base !== null || head !== null || worktree)) {
    throw bad("a PR and --base/--head/--worktree are mutually exclusive");
  }
  if (worktree && head !== null)
    throw bad("--head and --worktree are mutually exclusive");
  if (head !== null && base === null)
    throw bad("--head needs --base");
  if (pr !== null)
    return { kind: "pr", number: pr };
  if (worktree)
    return base === null ? { kind: "worktree" } : { kind: "worktree", base };
  if (base === null)
    return null;
  return head === null ? { kind: "merge-base", base, head: "HEAD" } : { kind: "range", base, head };
}
function pair(kind, base, head, text) {
  if (base === "" || head.includes("..")) {
    throw new CodeStatsError(`not a revision pair: '${text}'`, { kind: "bad-input" });
  }
  return { kind, base, head: head === "" ? "HEAD" : head };
}
function defaultBase(repo) {
  return guardCommand("could not find the default branch", () => {
    const target = repo.git.symbolicRef("refs/remotes/origin/HEAD");
    const branch = target?.replace(/^refs\/remotes\//, "");
    for (const ref of [branch, "origin/main"]) {
      if (ref !== undefined && repo.git.resolveRef(ref) !== null)
        return ref;
    }
    throw new CodeStatsError("no origin/HEAD or origin/main to compare with; name a base ref");
  });
}
function resolveCommit(repo, rev) {
  const sha = guardCommand(`could not resolve '${rev}'`, () => repo.git.resolveRef(`${rev}^{commit}`));
  if (sha === null)
    throw new CodeStatsError(`unknown revision '${rev}'`, { kind: "bad-input" });
  return sha;
}
function mergeBase(repo, a, b) {
  const [shaA, shaB] = [resolveCommit(repo, a), resolveCommit(repo, b)];
  const sha = guardCommand("could not find a merge base", () => repo.git.mergeBase(shaA, shaB));
  if (sha === null)
    throw new CodeStatsError(`no merge base between ${a} and ${b}`);
  return sha;
}
function parseOids(stdout) {
  try {
    const { baseRefOid, headRefOid } = JSON.parse(stdout);
    if (typeof baseRefOid !== "string" || typeof headRefOid !== "string")
      return null;
    if (baseRefOid === "" || headRefOid === "")
      return null;
    return { base: baseRefOid, head: headRefOid };
  } catch {
    return null;
  }
}
function resolvePr(repo, number) {
  const view = guardCommand(`could not read PR #${number}`, () => parseOids(repo.gh.rawChecked(["pr", "view", String(number), "--json", "baseRefOid,headRefOid"]).stdout), "gh");
  if (view === null)
    throw new CodeStatsError(`could not read PR #${number}`);
  const change = { kind: "pr", label: `PR #${number}`, pr: number };
  const local = repo.git.objectExists(view.head) && repo.git.objectExists(view.base);
  const base = local ? repo.git.soft.mergeBase(view.base, view.head) : null;
  return base === null ? { ...change, base: null, head: null } : { ...change, base, head: view.head };
}
function resolveChange(repo, spec) {
  const s = spec ?? { kind: "merge-base", base: defaultBase(repo), head: "HEAD" };
  switch (s.kind) {
    case "pr":
      return resolvePr(repo, s.number);
    case "range":
      return {
        kind: "range",
        label: `${s.base}..${s.head}`,
        pr: null,
        base: resolveCommit(repo, s.base),
        head: resolveCommit(repo, s.head)
      };
    case "merge-base":
      return {
        kind: "merge-base",
        label: `${s.base}...${s.head}`,
        pr: null,
        base: mergeBase(repo, s.base, s.head),
        head: resolveCommit(repo, s.head)
      };
    case "worktree":
      return {
        kind: "worktree",
        label: s.base === undefined ? "HEAD...worktree" : `${s.base}...worktree`,
        pr: null,
        base: s.base === undefined ? resolveCommit(repo, "HEAD") : mergeBase(repo, s.base, "HEAD"),
        head: null
      };
  }
}
var DIFF_FLAGS = [
  "-M",
  "--submodule=short",
  "--no-color",
  "--no-ext-diff",
  "--no-textconv",
  "--src-prefix=a/",
  "--dst-prefix=b/"
];
function untrackedDiff(repo, path) {
  const r = repo.git.raw(["diff", "--no-index", ...DIFF_FLAGS, "--", "/dev/null", path]);
  if (runFailed(r, (run) => run.exitCode === 1 && run.stderr.trim() === "")) {
    throw commandError(`could not read the diff of untracked ${path}`, r);
  }
  return r.stdout;
}
function readDiff(repo, change) {
  if (change.base === null) {
    const pr = change.pr;
    if (pr === null)
      throw new CodeStatsError(`${change.label} has no commits to diff`);
    return guardCommand(`could not read the diff of PR #${pr}`, () => repo.gh.prDiff(pr), "gh");
  }
  const argv = ["diff", "-U0", ...DIFF_FLAGS, change.base];
  if (change.head !== null)
    argv.push(change.head);
  return guardCommand("could not read the diff", () => {
    let text = repo.git.rawChecked(argv).stdout;
    if (change.kind === "worktree") {
      for (const path of repo.git.lsFiles({ others: true, excludeStandard: true })) {
        if (!path.endsWith("/"))
          text += untrackedDiff(repo, path);
      }
    }
    return text;
  });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/measure.js
import { mkdirSync, mkdtempSync as mkdtempSync3, realpathSync as realpathSync2, rmSync as rmSync3, writeFileSync as writeFileSync3 } from "node:fs";
import { tmpdir as tmpdir4 } from "node:os";
import { dirname as dirname4, join as join8, relative as relative2 } from "node:path";

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/analysis/complexity.js
import { mkdtempSync as mkdtempSync2, rmSync as rmSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { tmpdir as tmpdir2 } from "node:os";
import { extname as extname2, join as join4 } from "node:path";

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/analysis/typescript.js
import { createRequire as createRequire3 } from "node:module";
import { extname } from "node:path";

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/peer.js
import { createRequire as createRequire2 } from "node:module";
import { join as join3 } from "node:path";
function resolvePeer(specifier, from, accept = () => true) {
  for (const base of [join3(from, "package.json"), import.meta.url]) {
    let path;
    try {
      path = createRequire2(base).resolve(specifier);
    } catch {
      continue;
    }
    if (accept(path))
      return path;
  }
  return null;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/analysis/typescript.js
var TS_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];
function isTsSource(path) {
  return TS_EXTENSIONS.some((e) => path.endsWith(e)) && !/\.d\.[mc]?ts$/.test(path);
}
var recent = null;
function withParseMemo(run) {
  const outer = recent;
  recent ??= [];
  try {
    return run();
  } finally {
    recent = outer;
  }
}
function parseSource(ts, path, text) {
  const hit = recent?.find((r) => r.ts === ts && r.path === path && r.text === text);
  if (hit !== undefined)
    return hit.file;
  const ext = extname(path);
  const kind = ext === ".tsx" ? ts.ScriptKind.TSX : ext === ".jsx" ? ts.ScriptKind.JSX : ext === ".ts" || ext === ".mts" || ext === ".cts" ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
  if (recent !== null) {
    recent.unshift({ ts, path, text, file });
    recent.length = Math.min(recent.length, 2);
  }
  return file;
}
function hasCompilerApi(mod) {
  const m = mod;
  return m != null && typeof m.createSourceFile === "function" && m.ScriptKind !== undefined;
}
var require2 = createRequire3(import.meta.url);
var cache = new Map;
function loadTypeScript(root) {
  const cached = cache.get(root);
  if (cached !== undefined)
    return cached;
  const path = resolvePeer("typescript", root, (p) => hasCompilerApi(require2(p)));
  const found = path === null ? null : require2(path);
  cache.set(root, found);
  return found;
}
function typeScriptAt(root) {
  let resolves;
  return {
    found: () => cache.has(root) ? cache.get(root) !== null : resolves ??= resolvePeer("typescript", root) !== null,
    load: () => loadTypeScript(root)
  };
}
function isSource(ts) {
  const s = ts;
  return typeof s.found === "function" && typeof s.load === "function";
}
function typeScriptSource(ts) {
  if (ts !== null && isSource(ts))
    return ts;
  return { found: () => ts !== null, load: () => ts };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/analysis/complexity.js
function uniqueName(map, name) {
  if (!map.has(name))
    return name;
  let n = 2;
  while (map.has(`${name}#${n}`))
    n += 1;
  return `${name}#${n}`;
}
function createTypescriptAnalyzer(ts) {
  const source = typeScriptSource(ts);
  return {
    id: "typescript",
    available: () => source.found(),
    matches: isTsSource,
    analyze: (text, path) => {
      const loaded = source.load();
      return loaded === null ? new Map : typescriptComplexity(loaded, text, path);
    }
  };
}
function typescriptComplexity(ts, source, path) {
  const out = new Map;
  const sf = parseSource(ts, path, source);
  const K = ts.SyntaxKind;
  const nameOf = (n) => n !== undefined && (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isPrivateIdentifier(n)) ? n.text : null;
  const anon = new Map;
  function fnName(node, scope) {
    let own = null;
    if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node))
      own = nameOf(node.name);
    else if (ts.isGetAccessorDeclaration(node))
      own = `get ${nameOf(node.name) ?? "?"}`;
    else if (ts.isSetAccessorDeclaration(node))
      own = `set ${nameOf(node.name) ?? "?"}`;
    else if (ts.isConstructorDeclaration(node))
      own = "constructor";
    else {
      const p = node.parent;
      if (p !== undefined) {
        if (ts.isVariableDeclaration(p))
          own = nameOf(p.name);
        else if (ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p))
          own = nameOf(p.name);
      }
    }
    if (own === null) {
      const n = (anon.get(scope) ?? 0) + 1;
      anon.set(scope, n);
      const label = `<anonymous ${n}>`;
      return { full: scope === "" ? label : `${scope}.${label}`, named: false };
    }
    return { full: scope === "" ? own : `${scope}.${own}`, named: true };
  }
  function walk(node, scope, acc) {
    const fnLike = ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node) || ts.isConstructorDeclaration(node) || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node);
    if (fnLike) {
      if (node.body === undefined)
        return;
      const { full, named } = fnName(node, scope);
      const mine = { cc: 1 };
      ts.forEachChild(node, (c) => walk(c, named ? full : scope, mine));
      out.set(uniqueName(out, full), mine.cc);
      return;
    }
    if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) {
      const p = node.parent;
      const assigned = p !== undefined && (ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p)) ? nameOf(p.name) : null;
      const cls = nameOf(node.name) ?? assigned ?? `<class>`;
      const next = scope === "" ? cls : `${scope}.${cls}`;
      ts.forEachChild(node, (c) => walk(c, next, null));
      return;
    }
    if (acc !== null) {
      switch (node.kind) {
        case K.IfStatement:
        case K.ForStatement:
        case K.ForInStatement:
        case K.ForOfStatement:
        case K.WhileStatement:
        case K.DoStatement:
        case K.CaseClause:
        case K.CatchClause:
        case K.ConditionalExpression:
          acc.cc += 1;
          break;
        case K.BinaryExpression: {
          const op = node.operatorToken.kind;
          if (op === K.AmpersandAmpersandToken || op === K.BarBarToken || op === K.QuestionQuestionToken) {
            acc.cc += 1;
          }
          break;
        }
      }
    }
    ts.forEachChild(node, (c) => walk(c, scope, acc));
  }
  walk(sf, "", null);
  return out;
}
var LIZARD_EXTENSIONS = [
  ".rs",
  ".py",
  ".go",
  ".java",
  ".kt",
  ".swift",
  ".c",
  ".h",
  ".cc",
  ".cpp",
  ".hpp",
  ".cs",
  ".php",
  ".rb",
  ".scala"
];
function splitCsv(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0;i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (c === '"')
        quoted = false;
      else
        cur += c;
    } else if (c === '"')
      quoted = true;
    else if (c === ",") {
      out.push(cur);
      cur = "";
    } else
      cur += c;
  }
  out.push(cur);
  return out;
}
function parseLizardCsvByFile(csv, key = (file) => file) {
  const files = new Map;
  for (const line of csv.split(`
`)) {
    if (line.trim() === "")
      continue;
    const cols = splitCsv(line);
    const ccn = Number(cols[1]);
    const fn = cols[7] ?? "";
    const cut = (cols[8] ?? "").replace(/\s*\(.*$/s, "").trim();
    const name = cut === fn || cut.endsWith(`::${fn}`) ? cut : fn;
    if (!Number.isFinite(ccn) || name === "")
      continue;
    const file = key(cols[6]);
    let out = files.get(file);
    if (out === undefined)
      files.set(file, out = new Map);
    out.set(uniqueName(out, name), ccn);
  }
  return files;
}
var lizardTimeoutMs = (files) => 60000 + 1000 * files;
function createLizardAnalyzer(runner = spawnRunner("lizard")) {
  let ok;
  const analyzeAll = (sources, options = {}) => {
    if (sources.length === 0)
      return [];
    const dir = mkdtempSync2(join4(tmpdir2(), "code-stats-lizard-"));
    try {
      const files = sources.map((s, i) => {
        const file = `${i}${extname2(s.path)}`;
        writeFileSync2(join4(dir, file), s.text);
        return file;
      });
      const r = runner.run(["--csv", ...files], {
        cwd: dir,
        timeoutMs: options.timeoutMs ?? lizardTimeoutMs(files.length)
      });
      if (runFailed(r))
        throw new Error(`lizard failed: ${firstLine(stderrOrError(r), `exit ${r.exitCode}`)}`);
      const byFile = parseLizardCsvByFile(r.stdout);
      return files.map((file) => byFile.get(file) ?? new Map);
    } finally {
      rmSync2(dir, { recursive: true, force: true });
    }
  };
  return {
    id: "lizard",
    available() {
      if (ok === undefined) {
        try {
          ok = runner.run(["--version"], { cwd: tmpdir2() }).exitCode === 0;
        } catch {
          ok = false;
        }
      }
      return ok;
    },
    matches: (path) => LIZARD_EXTENSIONS.some((e) => path.endsWith(e)),
    analyze: (text, path) => analyzeAll([{ text, path }])[0],
    analyzeAll
  };
}
function defaultAnalyzers(ts) {
  return [createTypescriptAnalyzer(ts), createLizardAnalyzer()];
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/paths.js
import { isAbsolute, relative, resolve as resolve3, sep as sep2 } from "node:path";
function posix2(path) {
  return path.split(sep2).join("/");
}
function isWithin(path, dir) {
  return dir === "" || path === dir || path.startsWith(`${dir}/`);
}
function relativeWithin(root, path, from = root) {
  const rel = relative(root, resolve3(from, path));
  if (rel === ".." || rel.startsWith(`..${sep2}`) || isAbsolute(rel))
    return null;
  return rel === "" ? "." : posix2(rel);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/describe/packages.js
function manifestTest(names) {
  const files = new Set(names);
  return (path) => files.has(path.slice(path.lastIndexOf("/") + 1));
}
var ROOT_LABEL = "(repository root)";
function packageOf(path, dirs) {
  let best = "";
  for (const dir of dirs) {
    if (dir !== "" && isWithin(path, dir) && dir.length > best.length) {
      best = dir;
    }
  }
  return best;
}
function buildPackageMap(report, manifests, dependencies, options = {}) {
  const dirs = [...new Set(manifests.map((m) => m.dir))];
  const names = new Map;
  for (const m of manifests) {
    if (m.name !== null)
      names.set(m.dir, [...new Set([...names.get(m.dir) ?? [], m.name])]);
  }
  const newNode = (dir, status) => ({
    dir,
    label: names.get(dir)?.join(", ") ?? (dir === "" ? ROOT_LABEL : dir),
    status,
    files: 0,
    added: 0,
    removed: 0,
    logic: 0
  });
  const changed = new Map;
  const nodeAt = (dir) => {
    const node = changed.get(dir) ?? newNode(dir, "changed");
    changed.set(dir, node);
    return node;
  };
  for (const f of report.fileList) {
    const node = nodeAt(packageOf(f.path, dirs));
    node.files += 1;
    node.added += f.added;
    const logic = f.kindOperations?.logic;
    if (logic !== undefined)
      node.logic += logic.added + logic.changed + logic.moved;
    const from = f.oldPath === null ? node : nodeAt(packageOf(f.oldPath, dirs));
    if (from !== node)
      from.files += 1;
    from.removed += f.removed;
  }
  const maxNodes = options.maxNodes ?? 24;
  const byLines = [...changed.values()].sort((a, b) => b.added + b.removed - (a.added + a.removed) || a.dir.localeCompare(b.dir));
  const shown = byLines.slice(0, maxNodes);
  const shownDirs = new Set(shown.map((n) => n.dir));
  const dependents = [
    ...new Set(dependencies.filter((d) => shownDirs.has(d.to) && !changed.has(d.from) && d.from !== "").map((d) => d.from))
  ].sort();
  const affected = dependents.slice(0, Math.max(0, maxNodes - shown.length));
  const nodes = [...shown, ...affected.map((dir) => newNode(dir, "affected"))];
  const inMap = new Set(nodes.map((n) => n.dir));
  const seen = new Set;
  const edges = dependencies.filter((d) => {
    const key = `${d.from}\x00${d.to}`;
    if (d.from === d.to || !inMap.has(d.from) || !inMap.has(d.to) || seen.has(key))
      return false;
    seen.add(key);
    return true;
  });
  return {
    nodes,
    edges,
    omitted: byLines.length - shown.length,
    omittedDependents: dependents.length - affected.length
  };
}

// ../../../../@osdlc+gfm-table@0.5.1/node_modules/@osdlc/gfm-table/dist/cell-text.js
function escapeCellInsert(text) {
  return text.replace(/\r\n|\r|\n/g, " ").replace(/\|/g, "\\|");
}
function literalPipeFixes(text, inserted) {
  const fixes = [];
  let run = 0;
  for (let i = 0;i < text.length; i++) {
    const ch = text[i];
    if (ch === "|" && run % 2 === 1) {
      const start = i - run;
      const typed = inserted.some((range) => range.from <= i && range.to > start);
      fixes.push(typed ? { from: i, to: i, insert: "\\" } : { from: i - 1, to: i, insert: "" });
    }
    run = ch === "\\" ? run + 1 : 0;
  }
  return fixes;
}
function flatCell(text) {
  return text.replace(/\r\n|[\t\r\n]/g, " ").trim();
}
function escapeCell(text) {
  const flat = flatCell(text);
  let fixed = "";
  let at = 0;
  for (const fix of literalPipeFixes(flat, [{ from: 0, to: flat.length }])) {
    fixed += flat.slice(at, fix.from) + fix.insert;
    at = fix.to;
  }
  return escapeCellInsert(fixed + flat.slice(at));
}
function escapeCodeCell(text) {
  const flat = flatCell(text);
  let out = "";
  let run = 0;
  for (const ch of flat) {
    out += ch === "|" && run % 2 === 0 ? "\\|" : ch;
    run = ch === "\\" ? run + 1 : 0;
  }
  return out;
}

// ../../../../@osdlc+gfm-table@0.5.1/node_modules/@osdlc/gfm-table/dist/splices.js
function rowLineText(cells) {
  let text = "|";
  const offsets = [];
  for (const cell of cells) {
    text += " ";
    offsets.push(text.length);
    text += `${cell} |`;
  }
  return { text, offsets };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/markdown.js
var code = (s) => `\`${s.replace(/`/g, "'")}\``;
var codeCell = (s) => code(escapeCodeCell(s));
var cell = (s) => escapeCell(s);
var signed = (n) => n > 0 ? `+${n}` : String(n);
var bold = (s) => `**${s}**`;
function table(header, align, rows) {
  return [
    rowLineText(header.map(cell)).text,
    `|${[...align].map((a) => a === "r" ? "---:" : "---").join("|")}|`,
    ...rows.map((r) => rowLineText(r).text)
  ];
}
function notes(list, prefix = "Note") {
  return list.flatMap((n) => ["", `_${prefix}: ${n}_`]);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/glob.js
var import_picomatch = __toESM(require_picomatch2(), 1);
var GLOB_SYNTAX = /[*?[\]{}()!+@\\]/;
var UNUSUAL_PATH = /(?:^|\/)\.\.?(?:\/|$)|\/$/;
var UNUSUAL_GLOB = /(?:^|\/)\.\.?(?:\/|$)|^\/|\/\/|\/$/;
var isPlain = (text) => text !== "" && !GLOB_SYNTAX.test(text) && !UNUSUAL_GLOB.test(text);
var escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
function expandBraces(glob) {
  if (!/[{}]/.test(glob))
    return [glob];
  const m = /^([^{}]*)\{([^{}]*)\}([^{}]*)$/.exec(glob);
  if (m === null)
    return null;
  const [, pre, list, post] = m;
  const alternatives = list.split(",");
  if (alternatives.length < 2 || alternatives.some((a) => a === "" || a.includes(".."))) {
    return null;
  }
  return alternatives.map((a) => `${pre}${a}${post}`);
}
function shapeOf(glob) {
  if (isPlain(glob))
    return ["paths", glob];
  const inner = glob.startsWith("**/") && glob.endsWith("/**") ? glob.slice(3, -3) : null;
  if (inner !== null && isPlain(inner))
    return ["dirs", inner];
  const tail = glob.startsWith("**/") ? glob.slice(3) : null;
  if (tail !== null && isPlain(tail))
    return [tail.includes("/") ? "tails" : "names", tail];
  const ending = tail?.startsWith("*") === true ? tail.slice(1) : null;
  if (ending !== null && isPlain(ending) && !ending.includes("/"))
    return ["endings", ending];
  const rootEnding = glob.startsWith("*") ? glob.slice(1) : null;
  if (rootEnding !== null && isPlain(rootEnding) && !rootEnding.includes("/")) {
    return ["rootEndings", rootEnding];
  }
  const prefix = glob.endsWith("/**") ? glob.slice(0, -3) : null;
  if (prefix !== null && isPlain(prefix))
    return ["prefixes", prefix];
  return null;
}
function compileGlobs(globs, options) {
  if (globs.length === 0)
    return () => false;
  const shapes = {
    paths: [],
    names: [],
    tails: [],
    endings: [],
    rootEndings: [],
    dirs: [],
    prefixes: []
  };
  const others = [];
  for (const glob of globs) {
    const expanded = options.nobrace === true ? [glob] : expandBraces(glob);
    const shaped = expanded?.map(shapeOf) ?? [null];
    if (!shaped.every((s) => s !== null)) {
      others.push(glob);
      continue;
    }
    for (const [shape, text] of shaped)
      shapes[shape].push(text);
  }
  if (others.length === globs.length)
    return import_picomatch.default([...globs], options);
  const paths = new Set(shapes.paths);
  const names = new Set(shapes.names);
  const { endings, rootEndings } = shapes;
  const tails = shapes.tails.map((t) => [t, `/${t}`]);
  const prefixes = shapes.prefixes.map((p) => [p, `${p}/`]);
  const dirs = shapes.dirs.length === 0 ? null : new RegExp(`(?:^|/)(?:${shapes.dirs.map(escapeRegExp).join("|")})(?:/|$)`);
  const rest = others.length === 0 ? null : import_picomatch.default(others, options);
  let all;
  return (path) => {
    if (UNUSUAL_PATH.test(path))
      return (all ??= import_picomatch.default([...globs], options))(path);
    if (paths.has(path))
      return true;
    const slash = path.lastIndexOf("/");
    if (names.size > 0 && names.has(path.slice(slash + 1)))
      return true;
    for (const e of endings)
      if (path.endsWith(e))
        return true;
    if (slash < 0) {
      for (const e of rootEndings)
        if (path.endsWith(e))
          return true;
    }
    for (const [t, deep] of tails)
      if (path === t || path.endsWith(deep))
        return true;
    if (dirs?.test(path) === true)
      return true;
    for (const [p, under] of prefixes)
      if (path === p || path.startsWith(under))
        return true;
    return rest?.(path) ?? false;
  };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/groups.js
var FILE_GROUPS = [
  "source",
  "tests",
  "docs",
  "instructions",
  "other",
  "generated",
  "vendored"
];
var RULE_GROUPS = ["generated", "vendored", "instructions", "docs", "tests"];
var LOCKFILES = [
  "bun.lock",
  "bun.lockb",
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "deno.lock",
  "Cargo.lock",
  "Gemfile.lock",
  "composer.lock",
  "poetry.lock",
  "uv.lock",
  "Pipfile.lock",
  "go.sum",
  "flake.lock",
  "mix.lock",
  "pubspec.lock",
  "Package.resolved",
  "packages.lock.json"
];
var DEFAULT_RULES = Object.freeze({
  generated: Object.freeze([
    `**/{${LOCKFILES.join(",")}}`,
    "**/*.min.{js,mjs,cjs,css}",
    "**/*.map",
    "**/_generated/**",
    "**/__generated__/**",
    "**/*.generated.*",
    "**/*.pb.go",
    "**/*_pb2.py",
    "**/*_pb2_grpc.py",
    "**/__snapshots__/**",
    "**/*.snap"
  ]),
  vendored: Object.freeze([
    "**/node_modules/**",
    "**/vendor/**",
    "**/third_party/**",
    "**/third-party/**",
    "**/bower_components/**"
  ]),
  instructions: Object.freeze([
    "**/SKILL.md",
    "**/CLAUDE.md",
    "**/AGENTS.md",
    "**/GEMINI.md",
    "**/*.prompt.md",
    "**/skills/**/*.md",
    "**/.claude/agents/**",
    "**/.claude/commands/**",
    "**/.cursor/rules/**",
    "**/.github/copilot-instructions.md",
    "**/.github/instructions/**"
  ]),
  docs: Object.freeze([]),
  tests: Object.freeze([
    "**/*.{test,spec}.*",
    "**/*_test.go",
    "**/test_*.py",
    "**/*_test.py",
    "**/{test,tests,__tests__}/**"
  ])
});
var GENERATED_MARKER = /@generated\b|\bDO NOT EDIT\b/;
var MARKER_LINES = 5;
function hasGeneratedMarker(text) {
  return GENERATED_MARKER.test(text.split(`
`, MARKER_LINES).join(`
`));
}
function matchersFor(rules) {
  return Object.fromEntries(RULE_GROUPS.map((g) => [g, compileGlobs(rules[g] ?? [], { dot: true })]));
}
function createGroupClassifier(rules = {}) {
  const own = matchersFor(rules);
  const builtin = matchersFor(DEFAULT_RULES);
  return ({ path, category, attributes, text }) => {
    const ruled = RULE_GROUPS.find((g) => own[g](path));
    if (ruled !== undefined)
      return ruled;
    if (attributes?.generated === true)
      return "generated";
    if (attributes?.vendored === true)
      return "vendored";
    if (attributes?.documentation === true)
      return "docs";
    if (attributes?.generated !== false) {
      if (builtin.generated(path))
        return "generated";
      if (text !== undefined && hasGeneratedMarker(text))
        return "generated";
    }
    if (attributes?.vendored !== false && builtin.vendored(path))
      return "vendored";
    if (builtin.instructions(path))
      return "instructions";
    if (category === "prose")
      return "docs";
    if (builtin.tests(path))
      return "tests";
    return category === "programming" ? "source" : "other";
  };
}
function isUnreviewed(group) {
  return group === "generated" || group === "vendored";
}
function kindInGroup(group, kind) {
  return group === "instructions" && kind === "doc" ? "logic" : kind;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/kinds.js
var CONTENT_KINDS = ["logic", "boilerplate", "comment", "doc", "blank"];
function emptyKindCounts() {
  return { logic: 0, boilerplate: 0, comment: 0, doc: 0, blank: 0 };
}
function countKinds(kinds) {
  const counts = emptyKindCounts();
  for (const k of kinds)
    counts[k] += 1;
  return counts;
}
function addKindCounts(into, from) {
  for (const k of CONTENT_KINDS)
    into[k] += from[k];
}
function splitLines(text) {
  if (text === "")
    return [];
  const lines = stripBom(text).split(`
`);
  if (lines.at(-1) === "")
    lines.pop();
  return lines.map((l) => l.endsWith("\r") ? l.slice(0, -1) : l);
}
function linesMatch(fileLines, lines) {
  return lines.every((l) => fileLines[l.at - 1] === (l.at === 1 ? stripBom(l.text) : l.text));
}
function firstLine2(text) {
  const end = text.indexOf(`
`);
  return splitLines(end < 0 ? text : text.slice(0, end + 1))[0];
}
function stripBom(text) {
  return text.startsWith("\uFEFF") ? text.slice(1) : text;
}
var FENCE2 = /^ {0,3}(`{3,}|~{3,})/;

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/languages.generated.js
var SCC_LANGUAGES = [
  {
    name: "ABAP",
    extensions: ["abap"],
    filenames: [],
    shebangs: [],
    lineComments: ["*", "\\\""],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ABNF",
    extensions: ["abnf"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "AL",
    extensions: ["al"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "APL",
    extensions: ["apl", "aplf", "apln", "aplc", "dyalog"],
    filenames: [],
    shebangs: [],
    lineComments: ["⍝"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "ASP",
    extensions: ["asa", "asp"],
    filenames: [],
    shebangs: [],
    lineComments: ["'", "REM"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ASP.NET",
    extensions: ["asax", "ascx", "asmx", "aspx", "master", "sitemap", "webinfo"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["<!--", "-->"],
      ["<%--", "--%>"]
    ],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ATS",
    extensions: ["dats", "sats", "ats", "hats"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["/*", "*/"],
      ["(*", "*)"],
      ["////", "THISSHOULDNEVERAPPEARWEHOPE"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "AWK",
    extensions: ["awk"],
    filenames: [],
    shebangs: ["awk", "gawk", "mawk", "nawk"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "ActionScript",
    extensions: ["as"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Ada",
    extensions: ["ada", "adb", "ads", "pad"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Agda",
    extensions: ["agda"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "Alchemist",
    extensions: ["crn"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Alex",
    extensions: ["x"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Algol 68",
    extensions: ["a68"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["#", "#"],
      ["CO", "CO"],
      ["COMMENT", "COMMENT"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"', raw: true }]
  },
  {
    name: "Alloy",
    extensions: ["als"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "--"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Amber",
    extensions: ["ab"],
    filenames: [],
    shebangs: ["amber"],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Android Interface Definition Language",
    extensions: ["aidl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["/**", "*/"],
      ["/*", "*/"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Apex",
    extensions: ["apex", "trigger"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "AppleScript",
    extensions: ["applescript"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", "--"],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "ArkTs",
    extensions: ["ets"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "Arturo",
    extensions: ["art"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "AsciiDoc",
    extensions: ["adoc"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Assembly",
    extensions: ["s", "asm"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Astro",
    extensions: ["astro"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["<!--", "-->"],
      ["/*", "*/"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "AutoHotKey",
    extensions: ["ahk"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Autoconf",
    extensions: ["in"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", "dnl"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Avro",
    extensions: ["avdl", "avpr", "avsc"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "BASH",
    extensions: ["bash", "bash_login", "bash_logout", "bash_profile", "bashrc"],
    filenames: [".bash_login", ".bash_logout", ".bash_profile", ".bashrc"],
    shebangs: ["bash"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Basic",
    extensions: ["bas"],
    filenames: [],
    shebangs: [],
    lineComments: ["'"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Batch",
    extensions: ["bat", "btm", "cmd"],
    filenames: [],
    shebangs: [],
    lineComments: ["REM", "::"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Bazel",
    extensions: ["bzl", "build.bazel", "build", "workspace"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Bean",
    extensions: ["bean", "beancount"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Bicep",
    extensions: ["bicep"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "Bitbake",
    extensions: ["bb", "bbappend", "bbclass"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Bitbucket Pipeline",
    extensions: ["bitbucket-pipelines.yml"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Blade template",
    extensions: ["blade.php"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["{{--", "--}}"],
      ["<!--", "-->"]
    ],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Blueprint",
    extensions: ["blp"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Boo",
    extensions: ["boo"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""' }
    ]
  },
  {
    name: "Bosque",
    extensions: ["bsq"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Brainfuck",
    extensions: ["bf"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Bru",
    extensions: ["bru"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "BuildStream",
    extensions: ["bst"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "C",
    extensions: ["c", "ec", "pgc"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "C Header",
    extensions: ["h"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "C Shell",
    extensions: ["csh"],
    filenames: [".cshrc"],
    shebangs: ["csh", "tcsh"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "C#",
    extensions: ["cs", "csx"],
    filenames: [],
    shebangs: ["dotnet"],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '@"', end: '"', raw: true },
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "C++",
    extensions: ["cc", "cpp", "cxx", "c++", "pcc", "ino", "ccm", "cppm", "cxxm", "c++m", "mxx"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: 'R"', end: ')"', raw: true },
      { start: 'u8R"', end: ')"', raw: true },
      { start: 'uR"', end: ')"', raw: true },
      { start: 'UR"', end: ')"', raw: true },
      { start: 'LR"', end: ')"', raw: true },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "C++ Header",
    extensions: ["h", "hh", "hpp", "hxx", "h++", "inl", "ipp", "ixx", "tpp"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: 'R"', end: ')"', raw: true },
      { start: 'u8R"', end: ')"', raw: true },
      { start: 'uR"', end: ')"', raw: true },
      { start: 'UR"', end: ')"', raw: true },
      { start: 'LR"', end: ')"', raw: true },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "C3",
    extensions: ["c3"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["/*", "*/"],
      ["<*", "*>"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`", raw: true }
    ]
  },
  {
    name: "CMake",
    extensions: ["cmake", "cmakelists.txt"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [
      ["#[[", "]]"],
      ["#[=[", "]=]"],
      ["#[==[", "]==]"],
      ["#[===[", "]===]"],
      ["#[====[", "]====]"],
      ["#[=====[", "]=====]"],
      ["#[======[", "]======]"],
      ["#[=======[", "]=======]"],
      ["#[========[", "]========]"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: "[[", end: "]]", raw: true },
      { start: "[=[", end: "]=]", raw: true },
      { start: "[==[", end: "]==]", raw: true },
      { start: "[===[", end: "]===]", raw: true },
      { start: "[====[", end: "]====]", raw: true },
      { start: "[=====[", end: "]=====]", raw: true },
      { start: "[======[", end: "]======]", raw: true },
      { start: "[=======[", end: "]=======]", raw: true },
      { start: "[========[", end: "]========]", raw: true },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "COBOL",
    extensions: ["cob", "cbl", "ccp", "cobol", "cpy"],
    filenames: [],
    shebangs: [],
    lineComments: ["*"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "CSS",
    extensions: ["css"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "CSV",
    extensions: ["csv"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Cabal",
    extensions: ["cabal"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Cairo",
    extensions: ["cairo"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "Cangjie",
    extensions: ["cj"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: "'", end: "'" },
      { start: '"', end: '"' },
      { start: '"""', end: '"""' },
      { start: "'''", end: "'''" }
    ]
  },
  {
    name: "Cap'n Proto",
    extensions: ["capnp"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Cassius",
    extensions: ["cassius"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Ceylon",
    extensions: ["ceylon"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Chapel",
    extensions: ["chpl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Circom",
    extensions: ["circom"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Clipper",
    extensions: ["prg", "ch"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "&&"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Clojure",
    extensions: ["clj", "cljc"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ClojureScript",
    extensions: ["cljs"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Closure Template",
    extensions: ["soy"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["/**", "*/"],
      ["/*", "*/"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "CloudFormation (JSON)",
    extensions: ["json"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "CloudFormation (YAML)",
    extensions: ["yaml", "yml"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "CodeQL",
    extensions: ["ql", "qll"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "CoffeeScript",
    extensions: ["coffee"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["###", "###"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Cogent",
    extensions: ["cogent"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ColdFusion",
    extensions: ["cfm"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!---", "--->"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "ColdFusion CFScript",
    extensions: ["cfc"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Coq",
    extensions: ["v"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["(*", "*)"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Creole",
    extensions: ["creole"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Crystal",
    extensions: ["cr"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Cuda",
    extensions: ["cu", "cuh"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Cypher",
    extensions: ["cypher", "cql"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: "'", end: "'" },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "Cython",
    extensions: ["pyx", "pxi", "pxd"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""' },
      { start: "'''", end: "'''" }
    ]
  },
  {
    name: "D",
    extensions: ["d"],
    filenames: [],
    shebangs: ["rdmd"],
    lineComments: ["//"],
    blockComments: [
      ["/*", "*/"],
      ["/+", "+/"]
    ],
    nestedBlocks: true,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "D2",
    extensions: ["d2"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "DAML",
    extensions: ["daml"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "DM",
    extensions: ["dm"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "DOT",
    extensions: ["dot", "gv"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Dart",
    extensions: ["dart"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Device Tree",
    extensions: ["dts", "dtsi"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Dhall",
    extensions: ["dhall"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Docker ignore",
    extensions: [],
    filenames: [".dockerignore"],
    shebangs: [],
    lineComments: ["#", "//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Dockerfile",
    extensions: ["dockerfile"],
    filenames: ["dockerfile"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Document Type Definition",
    extensions: ["dtd"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Elixir",
    extensions: ["ex", "exs"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"""', end: '"""' },
      { start: '"', end: '"' },
      { start: "'''", end: "'''" },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Elixir Template",
    extensions: ["eex"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [
      { start: '"""', end: '"""' },
      { start: '"', end: '"' },
      { start: "'''", end: "'''" },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Elm",
    extensions: ["elm"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Emacs Dev Env",
    extensions: ["ede"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Emacs Lisp",
    extensions: ["el"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "EmiT",
    extensions: ["emit"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Erlang",
    extensions: ["erl", "hrl"],
    filenames: [],
    shebangs: ["escript"],
    lineComments: ["%"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Expect",
    extensions: ["exp"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Extensible Stylesheet Language Transformations",
    extensions: ["xslt", "xsl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "F#",
    extensions: ["fs", "fsi", "fsx", "fsscript"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["(*", "*)"]],
    nestedBlocks: true,
    quotes: [
      { start: '"', end: '"' },
      { start: '@"', end: '"', raw: true },
      { start: '"""', end: '"""', raw: true }
    ]
  },
  {
    name: "F*",
    extensions: ["fst"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "FIDL",
    extensions: ["fidl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "FORTRAN Legacy",
    extensions: ["f", "for", "ftn", "f77", "pfo"],
    filenames: [],
    shebangs: [],
    lineComments: ["c", "C", "!", "*"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "FSL",
    extensions: ["fsl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "FXML",
    extensions: ["fxml"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Factor",
    extensions: ["factor"],
    filenames: [],
    shebangs: [],
    lineComments: ["!"],
    blockComments: [
      ["![[", "]]"],
      ["![=[", "]=]"],
      ["![==[", "]==]"],
      ["![===[", "]===]"],
      ["![====[", "]====]"],
      ["![=====[", "]=====]"],
      ["![======[", "]======]"],
      ["/*", "*/"],
      ["((", "))"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "STRING:", end: ";" },
      { start: "[======[", end: "]======]" },
      { start: "[=====[", end: "]====]" },
      { start: "[====[", end: "]====]" },
      { start: "[===[", end: "]===]" },
      { start: "[==[", end: "]==]" },
      { start: "[=[", end: "]=]" },
      { start: "[[", end: "]]" }
    ]
  },
  {
    name: "Fennel",
    extensions: ["fnl"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: ",", end: "'" }
    ]
  },
  {
    name: "Fish",
    extensions: ["fish"],
    filenames: [],
    shebangs: ["fish"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Flow9",
    extensions: ["flow"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Forth",
    extensions: ["4th", "forth", "fr", "frt", "fth", "f83", "fb", "fpm", "e4", "rx", "ft"],
    filenames: [],
    shebangs: [],
    lineComments: ["\\"],
    blockComments: [["( ", ")"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Fortran Modern",
    extensions: ["f03", "f08", "f90", "f95"],
    filenames: [],
    shebangs: [],
    lineComments: ["!"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Fragment Shader File",
    extensions: ["fsh"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Freemarker Template",
    extensions: ["ftl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<#--", "-->"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Futhark",
    extensions: ["fut"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "GDScript",
    extensions: ["gd"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""' }
    ]
  },
  {
    name: "GLSL",
    extensions: ["vert", "tesc", "tese", "geom", "frag", "comp", "glsl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "GN",
    extensions: ["gn", "gni"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Game Maker Language",
    extensions: ["gml"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "///"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Game Maker Project",
    extensions: ["yyp"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Gemfile",
    extensions: [],
    filenames: ["gemfile"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Gherkin Specification",
    extensions: ["feature"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Gleam",
    extensions: ["gleam"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "///", "////"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Go",
    extensions: ["go"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`", raw: true },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Go Template",
    extensions: ["tmpl", "gohtml", "gotxt"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["{{/*", "*/}}"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Go+",
    extensions: ["gop"],
    filenames: [],
    shebangs: ["gop"],
    lineComments: ["//", "#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`", raw: true }
    ]
  },
  {
    name: "Godot Scene",
    extensions: ["tscn"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Gradle",
    extensions: ["gradle"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"""', end: '"""' },
      { start: "'''", end: "'''" },
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "GraphQL",
    extensions: ["graphql"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [['"""', '"""']],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '"""', end: '"""', doc: true }
    ]
  },
  {
    name: "Gremlin",
    extensions: ["gremlin"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: "'", end: "'" },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "Groovy",
    extensions: ["groovy", "grt", "gtpl", "gvy"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"""', end: '"""' },
      { start: "'''", end: "'''" },
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Gwion",
    extensions: ["gw"],
    filenames: [],
    shebangs: [],
    lineComments: ["#!"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "HAML",
    extensions: ["haml"],
    filenames: [],
    shebangs: [],
    lineComments: ["-#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "HCL",
    extensions: ["hcl"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "HEEx",
    extensions: ["heex", "leex"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["<!--", "-->"],
      ["<%!--", "--%>"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "HEX",
    extensions: ["hex"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "HTML",
    extensions: ["html", "htm"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Hamlet",
    extensions: ["hamlet"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Handlebars",
    extensions: ["hbs", "handlebars"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["<!--", "-->"],
      ["{{!", "}}"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Happy",
    extensions: ["y", "ly"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Hare",
    extensions: ["ha"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "Haskell",
    extensions: ["hs"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "Haxe",
    extensions: ["hx"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "IDL",
    extensions: ["idl", "webidl", "widl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "IEC61131-3",
    extensions: ["scl", "s7dcl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["(*", "*)"],
      ["/*", "*/"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: "'", end: "'" },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "INI",
    extensions: ["ini"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", ";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Idris",
    extensions: ["idr", "lidr"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: true,
    quotes: [
      { start: '"', end: '"' },
      { start: '"""', end: '"""' }
    ]
  },
  {
    name: "Intel HEX",
    extensions: ["ihex"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Isabelle",
    extensions: ["thy"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [
      ["{*", "*}"],
      ["(*", "*)"],
      ["‹", "›"],
      ["\\\\<open>", "\\\\<close>"]
    ],
    nestedBlocks: false,
    quotes: [{ start: "''", end: "''" }]
  },
  {
    name: "JAI",
    extensions: ["jai"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "JCL",
    extensions: ["jcl", "jcls"],
    filenames: [],
    shebangs: [],
    lineComments: ["//*"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "JSON",
    extensions: ["json"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "JSON5",
    extensions: ["json5"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "JSONC",
    extensions: ["jsonc"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "JSONL",
    extensions: ["jsonl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "JSX",
    extensions: ["jsx"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Jade",
    extensions: ["jade"],
    filenames: [],
    shebangs: [],
    lineComments: ["//-"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Janet",
    extensions: ["janet"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "``", end: "``" },
      { start: '@"', end: '"' }
    ]
  },
  {
    name: "Java",
    extensions: ["java"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "JavaScript",
    extensions: ["js", "cjs", "mjs"],
    filenames: [],
    shebangs: ["node"],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "JavaServer Pages",
    extensions: ["jsp"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Jenkins Buildfile",
    extensions: ["jenkinsfile"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Jinja",
    extensions: ["jinja", "j2", "jinja2"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["{#", "#}"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Jsonnet",
    extensions: ["jsonnet", "libsonnet"],
    filenames: [],
    shebangs: ["jsonnet"],
    lineComments: ["#", "//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "|||", end: "|||" },
      { start: '@"', end: '"' },
      { start: "@'", end: "'" }
    ]
  },
  {
    name: "Julia",
    extensions: ["jl"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["#=", "=#"]],
    nestedBlocks: true,
    quotes: [
      { start: '"', end: '"' },
      { start: '"""', end: '"""' }
    ]
  },
  {
    name: "Julius",
    extensions: ["julius"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Jupyter",
    extensions: ["ipynb", "jpynb"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Just",
    extensions: ["justfile"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "K",
    extensions: ["k"],
    filenames: [],
    shebangs: [],
    lineComments: ["/"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Korn Shell",
    extensions: ["ksh"],
    filenames: [".kshrc"],
    shebangs: ["ksh"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Kotlin",
    extensions: ["kt", "kts"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Koto",
    extensions: ["koto"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["#-", "-#"]],
    nestedBlocks: true,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "LALRPOP",
    extensions: ["lalrpop"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [
      { start: 'r"', end: '"', raw: true },
      { start: 'r#"', end: '"#', raw: true },
      { start: 'r##"', end: '"##', raw: true },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "LD Script",
    extensions: ["lds"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "LESS",
    extensions: ["less"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "LEX",
    extensions: ["l"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "LLVM IR",
    extensions: ["ll"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "LOLCODE",
    extensions: ["lol", "lols"],
    filenames: [],
    shebangs: [],
    lineComments: ["BTW"],
    blockComments: [["OBTW", "TLDR"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "LaTeX",
    extensions: ["tex"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Lean",
    extensions: ["lean", "hlean"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["/-", "-/"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "License",
    extensions: [],
    filenames: [
      "license",
      "licence",
      "copying",
      "copying3",
      "unlicense",
      "unlicence",
      "license-apache",
      "licence-apache",
      "license-mit",
      "licence-mit",
      "copyright"
    ],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Lisp",
    extensions: ["lisp", "lsp"],
    filenames: [],
    shebangs: ["sbcl"],
    lineComments: [";"],
    blockComments: [["#|", "|#"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "LiveScript",
    extensions: ["ls"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Lua",
    extensions: ["lua"],
    filenames: [],
    shebangs: ["lua"],
    lineComments: ["--"],
    blockComments: [
      ["--[[", "]]"],
      ["--[=[", "]=]"],
      ["--[==[", "]==]"],
      ["--[===[", "]===]"],
      ["--[====[", "]====]"],
      ["--[=====[", "]=====]"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "[[", end: "]]", raw: true }
    ]
  },
  {
    name: "Luau",
    extensions: ["luau"],
    filenames: [],
    shebangs: ["luau"],
    lineComments: ["--"],
    blockComments: [
      ["--[[", "]]"],
      ["--[=[", "]=]"],
      ["--[==[", "]==]"],
      ["--[===[", "]===]"],
      ["--[====[", "]====]"],
      ["--[=====[", "]=====]"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "`", end: "`" },
      { start: "[[", end: "]]", raw: true }
    ]
  },
  {
    name: "Lucius",
    extensions: ["lucius"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Luna",
    extensions: ["luna"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "MATLAB",
    extensions: ["m"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [["%{", "%}"]],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "MDX",
    extensions: ["mdx"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "MLIR",
    extensions: ["mlir"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "MQL Header",
    extensions: ["mqh"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "MQL4",
    extensions: ["mq4"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "MQL5",
    extensions: ["mq5"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "MSBuild",
    extensions: [
      "csproj",
      "vbproj",
      "fsproj",
      "vcproj",
      "vcxproj",
      "vcxproj.filters",
      "ilproj",
      "myapp",
      "props",
      "rdlc",
      "resx",
      "settings",
      "sln",
      "targets"
    ],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "MUMPS",
    extensions: ["mps"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Macromedia eXtensible Markup Language",
    extensions: ["mxml"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Madlang",
    extensions: ["mad"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["{#", "#}"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Makefile",
    extensions: ["makefile", "mak", "mk", "bp"],
    filenames: ["makefile", "gnumakefile"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Mako",
    extensions: ["mako", "mao"],
    filenames: [],
    shebangs: [],
    lineComments: ["##"],
    blockComments: [["<%doc>", "</%doc>"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Markdown",
    extensions: ["md", "markdown"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Max",
    extensions: ["maxpat"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Meson",
    extensions: ["meson.build", "meson_options.txt"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: "'", end: "'" },
      { start: "'''", end: "'''" }
    ]
  },
  {
    name: "Metal",
    extensions: ["metal"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Modula3",
    extensions: ["m3", "mg", "ig", "i3"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Module-Definition",
    extensions: ["def"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Mog",
    extensions: ["mog"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Mojo",
    extensions: ["mojo", "\uD83D\uDD25"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "r'", end: "'", raw: true },
      { start: 'r"', end: '"', raw: true },
      { start: "R'", end: "'", raw: true },
      { start: 'R"', end: '"', raw: true },
      { start: 't"', end: '"' },
      { start: 'rt"', end: '"', raw: true },
      { start: 'tr"', end: '"', raw: true },
      { start: 'rT"', end: '"', raw: true },
      { start: 'tR"', end: '"', raw: true },
      { start: '"""', end: '"""', doc: true },
      { start: "'''", end: "'''", doc: true },
      { start: 'r"""', end: '"""', raw: true, doc: true },
      { start: "r'''", end: "'''", raw: true, doc: true },
      { start: 'R"""', end: '"""', raw: true, doc: true },
      { start: "R'''", end: "'''", raw: true, doc: true },
      { start: 't"""', end: '"""', doc: true },
      { start: 'rt"""', end: '"""', raw: true, doc: true },
      { start: 'tr"""', end: '"""', raw: true, doc: true },
      { start: 'rT"""', end: '"""', raw: true, doc: true },
      { start: 'tR"""', end: '"""', raw: true, doc: true }
    ]
  },
  {
    name: "Monkey C",
    extensions: ["mc"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Moonbit",
    extensions: ["mbt"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Move",
    extensions: ["move"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Mustache",
    extensions: ["mustache"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["{{!", "}}"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Nature",
    extensions: ["n"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: "'", end: "'" },
      { start: '"', end: '"' },
      { start: "`", end: "`", raw: true }
    ]
  },
  {
    name: "Nial",
    extensions: ["ndf"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "Nim",
    extensions: ["nim"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '"""', end: '"""' }
    ]
  },
  {
    name: "Nix",
    extensions: ["nix"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Nushell",
    extensions: ["nu"],
    filenames: [],
    shebangs: ["nu"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "OCaml",
    extensions: ["ml", "mli"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["(*", "*)"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Objective C",
    extensions: ["m", "h"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Objective C++",
    extensions: ["mm"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Odin",
    extensions: ["odin"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Opalang",
    extensions: ["opa"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "OpenQASM",
    extensions: ["qasm"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "OpenTofu",
    extensions: ["tofu"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", "//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Org",
    extensions: ["org"],
    filenames: [],
    shebangs: [],
    lineComments: ["# "],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Oz",
    extensions: ["oz"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "PHP",
    extensions: ["php"],
    filenames: [],
    shebangs: ["php", "php5"],
    lineComments: ["#", "//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "PKGBUILD",
    extensions: ["pkgbuild"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "PL/SQL",
    extensions: ["fnc", "pkb", "pks", "prc", "trg", "vw"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'", raw: true }]
  },
  {
    name: "POML",
    extensions: ["poml"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "PRQL",
    extensions: ["prql"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""', doc: true },
      { start: "'''", end: "'''", doc: true },
      { start: 'r"""', end: '"""', doc: true },
      { start: "r'''", end: "'''", doc: true }
    ]
  },
  {
    name: "PSL Assertion",
    extensions: ["psl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Pascal",
    extensions: ["pas"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["{", "}"],
      ["(*", "*)"]
    ],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "Patch",
    extensions: ["patch", "diff"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Perl",
    extensions: ["pl", "plx", "pm"],
    filenames: [],
    shebangs: ["perl", "perl5"],
    lineComments: ["#"],
    blockComments: [["=pod", "=cut"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Picat",
    extensions: ["pi"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Pkl",
    extensions: ["pkl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '"#', end: '#"' },
      { start: '"##', end: '##"' },
      { start: '"""', end: '"""', raw: true }
    ]
  },
  {
    name: "Plain Text",
    extensions: ["text", "txt"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Polly",
    extensions: ["polly"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Pony",
    extensions: ["pony"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '"""', end: '"""' }
    ]
  },
  {
    name: "PostScript",
    extensions: ["ps"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: "(", end: ")" },
      { start: "<", end: ">" },
      { start: "<~", end: "~>" }
    ]
  },
  {
    name: "Powershell",
    extensions: ["ps1", "psm1"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["<#", "#>"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }],
    escape: "`"
  },
  {
    name: "Processing",
    extensions: ["pde"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Prolog",
    extensions: ["p", "pro"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Properties File",
    extensions: ["properties"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Protocol Buffers",
    extensions: ["proto"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Puppet",
    extensions: ["pp"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["=begin", "=end"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "PureScript",
    extensions: ["purs"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["{-", "-}"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "Python",
    extensions: ["py", "pyw", "pyi"],
    filenames: [],
    shebangs: ["python", "python2", "python3"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "r'", end: "'", raw: true },
      { start: 'r"', end: '"', raw: true },
      { start: '"""', end: '"""', doc: true },
      { start: "'''", end: "'''", doc: true },
      { start: 'r"""', end: '"""', raw: true, doc: true },
      { start: "r'''", end: "'''", raw: true, doc: true },
      { start: 'f"""', end: '"""', doc: true },
      { start: "f'''", end: "'''", doc: true }
    ]
  },
  {
    name: "Q#",
    extensions: ["qs"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "QCL",
    extensions: ["qcl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "QML",
    extensions: ["qml"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Qt Translation Source",
    extensions: ["ts"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "R",
    extensions: ["r"],
    filenames: [],
    shebangs: ["Rscript"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "RAML",
    extensions: ["raml", "rml"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Racket",
    extensions: ["rkt"],
    filenames: [],
    shebangs: ["racket"],
    lineComments: [";"],
    blockComments: [["#|", "|#"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Rakefile",
    extensions: [],
    filenames: ["rake", "rakefile"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["=begin", "=end"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Raku",
    extensions: ["raku", "rakumod", "rakutest", "rakudoc", "t"],
    filenames: [],
    shebangs: ["raku"],
    lineComments: ["#"],
    blockComments: [
      ["=begin", "=end"],
      ["#`(", ")"],
      ["#`[", "]"],
      ["#`{", "}"],
      ["#`｢", "｣"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "„", end: "“" },
      { start: "«", end: "»" },
      { start: "<<", end: ">>" },
      { start: "“", end: "”" },
      { start: "’", end: "‘" },
      { start: "｢", end: "｣" }
    ]
  },
  {
    name: "Razor",
    extensions: ["cshtml", "razor"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["<!--", "-->"],
      ["@*", "*@"]
    ],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ReScript",
    extensions: ["res", "resi"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "ReStructuredText",
    extensions: ["rst"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "ReasonML",
    extensions: ["re", "rei"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Rebol",
    extensions: ["reb"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [["{", "}"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Redscript",
    extensions: ["reds"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "///"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Report Definition Language",
    extensions: ["rdl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Rich Text Format",
    extensions: ["rtf"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Robot Framework",
    extensions: ["robot"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Ruby",
    extensions: ["rb"],
    filenames: [],
    shebangs: ["ruby"],
    lineComments: ["#"],
    blockComments: [["=begin", "=end"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Ruby HTML",
    extensions: ["rhtml", "erb"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Rust",
    extensions: ["rs"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [
      { start: 'r"', end: '"', raw: true },
      { start: 'r#"', end: '"#', raw: true },
      { start: 'r##"', end: '"##', raw: true },
      { start: 'r###"', end: '"###', raw: true },
      { start: 'r####"', end: '"####', raw: true },
      { start: 'r#####"', end: '"#####', raw: true },
      { start: 'r######"', end: '"######', raw: true },
      { start: 'r#######"', end: '"#######', raw: true },
      { start: 'r########"', end: '"########', raw: true },
      { start: 'br"', end: '"', raw: true },
      { start: 'br#"', end: '"#', raw: true },
      { start: 'br##"', end: '"##', raw: true },
      { start: 'br###"', end: '"###', raw: true },
      { start: 'br####"', end: '"####', raw: true },
      { start: 'br#####"', end: '"#####', raw: true },
      { start: 'br######"', end: '"######', raw: true },
      { start: 'br#######"', end: '"#######', raw: true },
      { start: 'br########"', end: '"########', raw: true },
      { start: "b'", end: "'" },
      { start: '"', end: '"' }
    ]
  },
  {
    name: "SAS",
    extensions: ["sas"],
    filenames: [],
    shebangs: [],
    lineComments: ["*"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "SKILL",
    extensions: ["il"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "SNOBOL",
    extensions: ["sno"],
    filenames: [],
    shebangs: [],
    lineComments: ["*"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "SPDX",
    extensions: ["spdx"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "SPL",
    extensions: ["spl"],
    filenames: [],
    shebangs: ["spl"],
    lineComments: [],
    blockComments: [['"', '";']],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "^", end: " " },
      { start: "^", end: ">" },
      { start: "^", end: ":" }
    ]
  },
  {
    name: "SQL",
    extensions: ["sql", "dml", "ddl", "dql"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'", raw: true }]
  },
  {
    name: "SRecode Template",
    extensions: ["srt"],
    filenames: [],
    shebangs: [],
    lineComments: [";;"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "SVG",
    extensions: ["svg"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Sass",
    extensions: ["sass", "scss"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Scala",
    extensions: ["sc", "scala"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Scallop",
    extensions: ["scl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Scheme",
    extensions: ["scm", "ss"],
    filenames: [],
    shebangs: [],
    lineComments: [";"],
    blockComments: [["#|", "|#"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "Scons",
    extensions: ["csig", "sconstruct", "sconscript"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""' },
      { start: "'''", end: "'''" }
    ]
  },
  {
    name: "Seed7",
    extensions: ["sd7", "s7i"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Shell",
    extensions: ["sh"],
    filenames: [".tcshrc"],
    shebangs: ["sh"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Sieve",
    extensions: ["sieve"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Slang",
    extensions: ["slang"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Slint",
    extensions: ["slint"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Smalltalk",
    extensions: ["cs.st", "pck.st"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [['"', '"']],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "Smarty Template",
    extensions: ["tpl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["{*", "*}"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Snakemake",
    extensions: ["smk", "rules"],
    filenames: ["snakefile"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""', doc: true },
      { start: "'''", end: "'''", doc: true },
      { start: 'r"""', end: '"""', doc: true },
      { start: "r'''", end: "'''", doc: true }
    ]
  },
  {
    name: "Softbridge Basic",
    extensions: ["sbl"],
    filenames: [],
    shebangs: [],
    lineComments: ["'"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Solidity",
    extensions: ["sol"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Specman e",
    extensions: ["e"],
    filenames: [],
    shebangs: [],
    lineComments: ["--", "//"],
    blockComments: [["'>", "<'"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Spice Netlist",
    extensions: ["ckt"],
    filenames: [],
    shebangs: [],
    lineComments: ["*"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Stan",
    extensions: ["stan"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", "//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Standard ML (SML)",
    extensions: ["sml"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Stata",
    extensions: ["do", "ado"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "*"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '`"', end: `"'` }
    ]
  },
  {
    name: "Stylus",
    extensions: ["styl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Svelte",
    extensions: ["svelte"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["<!--", "-->"],
      ["/*", "*/"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Swift",
    extensions: ["swift"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Swig",
    extensions: ["i"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "SystemVerilog",
    extensions: ["sv", "svh"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Systemd",
    extensions: [
      "automount",
      "device",
      "link",
      "mount",
      "path",
      "scope",
      "service",
      "slice",
      "socket",
      "swap",
      "target",
      "timer"
    ],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "TCL",
    extensions: ["tcl"],
    filenames: [],
    shebangs: ["tcl"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "TL",
    extensions: ["tl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "///"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "TOML",
    extensions: ["toml"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: '"""', end: '"""' },
      { start: "'''", end: "'''" }
    ]
  },
  {
    name: "TOON",
    extensions: ["toon"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "TTCN-3",
    extensions: ["ttcn", "ttcn3", "ttcnpp"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Tact",
    extensions: ["tact"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "///"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "TaskPaper",
    extensions: ["taskpaper"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "TeX",
    extensions: ["tex", "sty"],
    filenames: [],
    shebangs: [],
    lineComments: ["%"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Teal",
    extensions: ["teal"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Templ",
    extensions: ["templ"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`", raw: true }
    ]
  },
  {
    name: "TemplateToolkit",
    extensions: ["tt", "tt2"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["[%#", "%]"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Tera",
    extensions: ["tera"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [
      ["<!--", "-->"],
      ["{#", "#}"]
    ],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Terraform",
    extensions: ["tf", "tfvars", "tf.json"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", "//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Textile",
    extensions: ["textile"],
    filenames: [],
    shebangs: [],
    lineComments: ["###. "],
    blockComments: [["###.. ", "p. "]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Thrift",
    extensions: ["thrift"],
    filenames: [],
    shebangs: [],
    lineComments: ["//", "#"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Treetop",
    extensions: ["treetop", "tt"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "Twig Template",
    extensions: ["twig"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "TypeScript",
    extensions: ["ts", "tsx", "cts", "mts"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "TypeScript Typings",
    extensions: ["d.ts"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "TypeSpec",
    extensions: ["tsp"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '"""', end: '"""', raw: true }
    ]
  },
  {
    name: "Typst",
    extensions: ["typ"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Unreal Script",
    extensions: ["uc", "uci", "upkg"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Up",
    extensions: ["up"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "Ur/Web",
    extensions: ["ur", "urs"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Ur/Web Project",
    extensions: ["urp"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "V",
    extensions: ["v"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "VHDL",
    extensions: ["vhd", "vhdl"],
    filenames: [],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Vala",
    extensions: ["vala"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: '@"', end: '"' },
      { start: '"""', end: '"""', raw: true }
    ]
  },
  {
    name: "Varnish Configuration",
    extensions: ["vcl"],
    filenames: [],
    shebangs: [],
    lineComments: ["#", "//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Verilog",
    extensions: ["vg", "vh", "v"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Verilog Args File",
    extensions: ["irunargs", "xrunargs"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Vertex Shader File",
    extensions: ["vsh"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Vim Script",
    extensions: ["vim", "vimrc", "gvimrc"],
    filenames: ["_vimrc", ".vimrc", "_gvimrc", ".gvimrc", "vimrc", "gvimrc"],
    shebangs: [],
    lineComments: ['"', "#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: "'", end: "'" }]
  },
  {
    name: "Visual Basic",
    extensions: ["vb"],
    filenames: [],
    shebangs: [],
    lineComments: ["'"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Visual Basic for Applications",
    extensions: ["cls"],
    filenames: [],
    shebangs: [],
    lineComments: ["'"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Vue",
    extensions: ["vue"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [
      ["<!--", "-->"],
      ["/*", "*/"]
    ],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "W.I.S.E. Jobfile",
    extensions: ["fgmj"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Web Services Description Language",
    extensions: ["wsdl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "WebGPU Enhanced Shading Language",
    extensions: ["wesl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "WebGPU Shading Language",
    extensions: ["wgsl"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: []
  },
  {
    name: "Windows Resource-Definition Script",
    extensions: ["rc"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Wolfram",
    extensions: ["nb", "wl"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["(*", "*)"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "Wren",
    extensions: ["wren"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "XAML",
    extensions: ["xaml"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "XHTML",
    extensions: ["xhtml", "xhtm", "xht"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "XML",
    extensions: ["xml"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "XML Schema",
    extensions: ["xsd"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "XMake",
    extensions: [],
    filenames: ["xmake.lua", "xpack.lua"],
    shebangs: [],
    lineComments: ["--"],
    blockComments: [
      ["--[[", "]]"],
      ["--[=[", "]=]"],
      ["--[==[", "]==]"],
      ["--[===[", "]===]"],
      ["--[====[", "]====]"],
      ["--[=====[", "]=====]"]
    ],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "[[", end: "]]", raw: true }
    ]
  },
  {
    name: "Xcode Config",
    extensions: ["xcconfig"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Xtend",
    extensions: ["xtend"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "YAML",
    extensions: ["yaml", "yml"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Yarn",
    extensions: ["yarn"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Zen C",
    extensions: ["zc"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: 'r"""', end: '"""', raw: true }
    ]
  },
  {
    name: "Zig",
    extensions: ["zig"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "\\\\", end: `
` }
    ]
  },
  {
    name: "ZoKrates",
    extensions: ["zok"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "Zsh",
    extensions: ["zsh", "zshenv", "zlogin", "zlogout", "zprofile", "zshrc"],
    filenames: [".zshenv", ".zlogin", ".zlogout", ".zprofile", ".zshrc"],
    shebangs: ["zsh"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" }
    ]
  },
  {
    name: "bait",
    extensions: ["bt"],
    filenames: [],
    shebangs: [],
    lineComments: ["//"],
    blockComments: [["/*", "*/"]],
    nestedBlocks: true,
    quotes: [
      { start: "'", end: "'" },
      { start: '"', end: '"' },
      { start: "`", end: "`" }
    ]
  },
  {
    name: "gitignore",
    extensions: [],
    filenames: [".gitignore"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "hoon",
    extensions: ["hoon"],
    filenames: [],
    shebangs: [],
    lineComments: ["::"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [
      { start: '"', end: '"' },
      { start: "'", end: "'" },
      { start: "```", end: "```" }
    ]
  },
  {
    name: "ignore",
    extensions: [],
    filenames: [".ignore"],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "jq",
    extensions: ["jq"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "m4",
    extensions: ["m4"],
    filenames: [],
    shebangs: [],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "nuspec",
    extensions: ["nuspec"],
    filenames: [],
    shebangs: [],
    lineComments: [],
    blockComments: [["<!--", "-->"]],
    nestedBlocks: false,
    quotes: [{ start: '"', end: '"' }]
  },
  {
    name: "sed",
    extensions: ["sed"],
    filenames: [],
    shebangs: ["sed"],
    lineComments: ["#"],
    blockComments: [],
    nestedBlocks: false,
    quotes: []
  },
  {
    name: "wenyan",
    extensions: ["wy"],
    filenames: [],
    shebangs: [],
    lineComments: ["批曰", "注曰", "疏曰"],
    blockComments: [],
    nestedBlocks: false,
    quotes: [{ start: "「「", end: "」」" }]
  }
];

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/overlay.js
var SPLIT_LANGUAGES = [
  { name: "SCSS", from: "Sass", extensions: ["scss"] }
];
var EXTENSION_PREFERENCE = {
  h: "C Header",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  ts: "TypeScript",
  m: "Objective C",
  tex: "LaTeX",
  v: "Verilog",
  tt: "TemplateToolkit",
  scl: "IEC61131-3"
};
var PATH_LANGUAGES = [
  [/(?:^|\/)(?:licen[cs]e|copying)(?:[-.][^/]*)?\.(?:md|txt|rst)$/, "License"],
  [/(?:^|\/)(?:ts|js)config(?:\.[^/]*)?\.json$/, "JSONC"],
  [/(?:^|\/)\.vscode\/[^/]+\.json$/, "JSONC"],
  [/(?:^|\/)\.?devcontainer(?:\/[^/]+)?\.json$/, "JSONC"],
  [/(?:^|\/)\.(?:eslintrc|babelrc|swcrc)(?:\.json)?$/, "JSONC"],
  [/(?:^|\/)dockerfile\.[^/]+$/, "Dockerfile"]
];
var PROSE = [
  "AsciiDoc",
  "Creole",
  "LaTeX",
  "Org",
  "Plain Text",
  "ReStructuredText",
  "Rich Text Format",
  "TaskPaper",
  "TeX",
  "Textile",
  "Typst"
];
var DATA = [
  "Avro",
  "Bitbucket Pipeline",
  "CSV",
  "CloudFormation (JSON)",
  "CloudFormation (YAML)",
  "Docker ignore",
  "Document Type Definition",
  "Emacs Dev Env",
  "Game Maker Project",
  "Godot Scene",
  "HEX",
  "INI",
  "Intel HEX",
  "JSON5",
  "JSONL",
  "Jupyter",
  "MSBuild",
  "Patch",
  "Properties File",
  "Report Definition Language",
  "SVG",
  "TOON",
  "Ur/Web Project",
  "Verilog Args File",
  "Web Services Description Language",
  "XML",
  "XML Schema",
  "Xcode Config",
  "YAML",
  "gitignore",
  "ignore",
  "nuspec"
];
var LEGAL = ["License", "SPDX"];
var JS_DOC = { block: ["/**"] };
var C_DOC = { line: ["///", "//!"], block: ["/**", "/*!"] };
var SLASH_DOC = { line: ["///"], block: ["/**"] };
var JS_BOILERPLATE = [
  /^import\b\s*(?:type\s+)?(?:[\w$*{]|['"])/,
  /^export\s+(?:type\s+)?(?:\*|\{)/,
  /^(?:const|let|var)\s+[\w${}\s,:]+=\s*require\s*\(\s*['"][^'"]*['"]\s*\)\s*;?$/,
  /^['"]use (?:strict|client|server)['"];?$/
];
var TRIPLE_SLASH_DIRECTIVES = [/^\/\/\/\s*<(?:reference|amd-module|amd-dependency)\b/];
var C_BOILERPLATE = [/^#\s*include\b/, /^#\s*import\b/, /^#\s*pragma\s+once\b/];
var JVM_BOILERPLATE = [/^package\s+[\w.]+\s*;?$/, /^import\s/];
var JVM_ANNOTATIONS = [/^@[\w.:]+(?:\s*\(.*\))?$/];
var SCRIPT_QUOTES = [
  { start: "'", end: "'" },
  { start: "`", end: "`" }
];
var JS = {
  doc: JS_DOC,
  boilerplate: JS_BOILERPLATE,
  boilerplateComments: TRIPLE_SLASH_DIRECTIVES,
  interpolation: { "`": [["${", "}"]] },
  syntax: { regexLiterals: true }
};
var C_FAMILY = {
  doc: C_DOC,
  boilerplate: C_BOILERPLATE,
  syntax: { charLiterals: true }
};
var CSS_FAMILY = {
  boilerplate: [/^@(?:import|use|forward)\b/],
  extraQuotes: [{ start: "'", end: "'" }]
};
var CPP_FAMILY = {
  ...C_FAMILY,
  syntax: { ...C_FAMILY.syntax, cppRawStrings: true }
};
var C_LAYOUT = {
  insignificantWhitespace: "between-tokens",
  significantWhitespaceLines: [/^\s*#\s*define\b/]
};
var KOTLIN_SCALA = {
  doc: JS_DOC,
  boilerplate: JVM_BOILERPLATE,
  boilerplatePrefixes: JVM_ANNOTATIONS,
  quotes: [
    { start: '"""', end: '"""', raw: true },
    { start: '"', end: '"' },
    { start: "`", end: "`", raw: true, singleLine: true }
  ],
  syntax: { charLiterals: true }
};
var RUBY_INTERPOLATION = [["#{", "}"]];
var SOURCE = [/^(?:source|\.)\s+\S/];
function family(names, overlay) {
  return names.map((n) => [n, overlay]);
}
var OVERLAYS = new Map([
  ["FORTRAN Legacy", { columnOneComments: ["c", "C", "*"] }],
  ["ABAP", { columnOneComments: ["*"] }],
  ...family(PROSE, { category: "prose" }),
  ...family(DATA, { category: "data" }),
  ...family(LEGAL, { category: "legal" }),
  ...family(["Markdown", "MDX"], {
    category: "prose",
    blockComments: [["<!--", "-->"]],
    syntax: { fencedCode: true, blockCommentsAtLineStart: true }
  }),
  [
    "JSON",
    {
      category: "data",
      quotes: [{ start: '"', end: '"' }],
      insignificantWhitespace: "between-tokens"
    }
  ],
  ["JSONC", { category: "data" }],
  [
    "TOML",
    {
      category: "data",
      quotes: [
        { start: '"""', end: '"""' },
        { start: "'''", end: "'''", raw: true },
        { start: '"', end: '"' },
        { start: "'", end: "'", raw: true }
      ]
    }
  ],
  [
    "JavaScript",
    {
      ...JS,
      insignificantWhitespace: "between-tokens",
      markupExtensions: ["js"],
      extraShebangs: ["nodejs", "zx"]
    }
  ],
  [
    "TypeScript",
    {
      ...JS,
      insignificantWhitespace: "between-tokens",
      markupExtensions: ["tsx"],
      extraShebangs: ["bun", "deno", "tsx", "ts-node"]
    }
  ],
  [
    "TypeScript Typings",
    { ...JS, insignificantWhitespace: "between-tokens", extraExtensions: ["d.mts", "d.cts"] }
  ],
  [
    "JSX",
    {
      ...JS,
      insignificantWhitespace: "between-tokens",
      markupExtensions: ["jsx"],
      extraQuotes: SCRIPT_QUOTES
    }
  ],
  ...family(["Vue", "Svelte", "Astro"], { ...JS, extraQuotes: SCRIPT_QUOTES }),
  ...family(["C", "C Header"], { ...C_FAMILY, ...C_LAYOUT }),
  ...family(["Objective C", "Cuda"], C_FAMILY),
  ...family(["C++", "C++ Header"], { ...CPP_FAMILY, ...C_LAYOUT }),
  ["Objective C++", CPP_FAMILY],
  [
    "Rust",
    {
      doc: C_DOC,
      boilerplate: [
        /^(?:pub(?:\([^)]*\))?\s+)?use\s/,
        /^(?:pub(?:\([^)]*\))?\s+)?mod\s+\w+\s*;/,
        /^extern\s+crate\s/
      ],
      syntax: { multilineStrings: true, charLiterals: true },
      insignificantWhitespace: "between-tokens"
    }
  ],
  ["Go", { boilerplate: [/^package\s/, /^import\b/], insignificantWhitespace: "between-tokens" }],
  [
    "Java",
    {
      insignificantWhitespace: "between-tokens",
      doc: JS_DOC,
      boilerplate: JVM_BOILERPLATE,
      boilerplatePrefixes: JVM_ANNOTATIONS,
      extraQuotes: [{ start: '"""', end: '"""' }]
    }
  ],
  [
    "Kotlin",
    {
      ...KOTLIN_SCALA,
      interpolation: { '"': [["${", "}"]], '"""': [["${", "}"]] },
      insignificantWhitespace: "between-tokens"
    }
  ],
  ["Scala", KOTLIN_SCALA],
  ...family(["Groovy", "Gradle"], { doc: JS_DOC, boilerplate: JVM_BOILERPLATE }),
  [
    "C#",
    {
      insignificantWhitespace: "between-tokens",
      doc: SLASH_DOC,
      boilerplate: [
        /^(?:global\s+)?using\s+(?:static\s+)?[\w.]+(?:\s*=\s*[\w.<>, ]+)?\s*;/,
        /^namespace\s+[\w.]+\s*;/
      ],
      quotes: [
        { start: '@"', end: '"', raw: true, doubledEnd: true },
        { start: '@$"', end: '"', raw: true, doubledEnd: true },
        { start: '"', end: '"' },
        { start: "'", end: "'" }
      ],
      syntax: { csharpRawStrings: true }
    }
  ],
  [
    "Swift",
    {
      insignificantWhitespace: "between-tokens",
      doc: SLASH_DOC,
      boilerplate: [/^import\s/],
      extraQuotes: [{ start: '"""', end: '"""' }]
    }
  ],
  ["Dart", { doc: SLASH_DOC, boilerplate: [/^(?:import|export|part(?:\s+of)?|library)\s/] }],
  [
    "Zig",
    { doc: { line: ["///", "//!"] }, boilerplate: [/^(?:pub\s+)?const\s+\w+\s*=\s*@import\(/] }
  ],
  ["Solidity", { doc: SLASH_DOC, boilerplate: [/^import\s/, /^pragma\s/] }],
  ["F#", { doc: { line: ["///"] }, boilerplate: [/^open\s/] }],
  ["OCaml", { boilerplate: [/^open\s/] }],
  [
    "Python",
    {
      boilerplate: [/^import\s/, /^from\s+[\w.][\w.\s]*?(?:\s+import\b|\s*\\$)/],
      extraShebangs: ["uv"],
      quotes: [
        { start: '"', end: '"', doc: true },
        { start: "'", end: "'", doc: true },
        { start: "r'", end: "'", doc: true },
        { start: 'r"', end: '"', doc: true },
        { start: '"""', end: '"""', doc: true },
        { start: "'''", end: "'''", doc: true },
        { start: 'r"""', end: '"""', doc: true },
        { start: "r'''", end: "'''", doc: true },
        { start: 'f"""', end: '"""', doc: true },
        { start: "f'''", end: "'''", doc: true }
      ],
      docstrings: {
        owners: /^(?:async\s+)?(?:def|class)\b/,
        prefixes: /(?:[uU]|[rR]?[fF]|[fF]?[rR])(?=["'])/y
      },
      syntax: { lineContinuation: true }
    }
  ],
  ["Cython", { boilerplate: [/^c?import\s/, /^from\s+[\w.]+\s+c?import\b/] }],
  [
    "Ruby",
    {
      boilerplate: [/^require(?:_relative)?\b/],
      interpolation: { '"': RUBY_INTERPOLATION, "`": RUBY_INTERPOLATION },
      codeTokens: [
        "$'",
        '$"',
        "$`",
        ":/",
        ":%"
      ],
      syntax: {
        multilineStrings: true,
        regexLiterals: true,
        percentLiterals: true,
        questionMarkChars: true,
        blockCommentLines: true
      },
      heredoc: /^(?<![\w)\]}<])<<([-~]?)(?:(['"`])(.+?)\2|([A-Za-z_]\w*))/
    }
  ],
  [
    "PHP",
    {
      doc: JS_DOC,
      boilerplate: [
        /^<\?php\s*$/,
        /^use\s/,
        /^namespace\s+[\w\\]+\s*;/,
        /^(?:require|include)(?:_once)?\b/
      ],
      codeTokens: ["#["],
      syntax: { multilineStrings: true },
      heredoc: /^<<<\s*(['"]?)([A-Za-z_]\w*)\1/
    }
  ],
  ...family(["CSS", "SCSS", "LESS"], {
    ...CSS_FAMILY,
    insignificantWhitespace: "beside-punctuation"
  }),
  ["Sass", CSS_FAMILY],
  ["Stylus", CSS_FAMILY],
  ["Haskell", { boilerplate: [/^import\s/, /^module\s/], extraQuotes: [{ start: '"', end: '"' }] }],
  [
    "Elixir",
    { boilerplate: [/^(?:alias|import|require|use)\s/], syntax: { multilineStrings: true } }
  ],
  ["Lua", { boilerplate: [/^local\s+\w+\s*=\s*require\b/] }],
  [
    "Perl",
    {
      boilerplate: [/^use\s/, /^require\s/, /^package\s+[\w:]+\s*;/],
      syntax: { multilineStrings: true },
      heredoc: /^<<(~?)(['"]?)([A-Za-z_]\w*)\2/
    }
  ],
  ["Nix", { syntax: { multilineStrings: true } }],
  ["R", { boilerplate: [/^(?:library|require)\(/] }],
  ["Julia", { boilerplate: [/^(?:using|import)\s/] }],
  ["Powershell", { extraShebangs: ["pwsh"] }],
  ...family(["Shell", "BASH", "Zsh", "Korn Shell"], {
    significantLineEndings: true,
    boilerplate: SOURCE,
    quotes: [
      { start: '"', end: '"' },
      { start: "$'", end: "'" },
      { start: "'", end: "'", raw: true }
    ],
    interpolation: {
      '"': [
        ["$(", ")"],
        ["${", "}"]
      ]
    },
    codeTokens: ["\\\\", "\\'", "\\\"", "\\#", "\\$"],
    syntax: { multilineStrings: true, lineCommentsAtWordStart: true },
    heredoc: /^(?<!<)<<(-?)\s*(?:(['"])(.+?)\2|\\?([A-Za-z_]\w*))/
  }),
  [
    "Fish",
    {
      significantLineEndings: true,
      boilerplate: SOURCE,
      syntax: { multilineStrings: true },
      heredoc: /^<<(-?)\s*(['"]?)([A-Za-z_]\w*)\2/
    }
  ],
  ...family(["C Shell", "Makefile"], { significantLineEndings: true })
]);
function overlayFor(language) {
  return OVERLAYS.get(language) ?? {};
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/language.js
var NO_SYNTAX_FLAGS = {
  multilineStrings: false,
  regexLiterals: false,
  charLiterals: false,
  cppRawStrings: false,
  csharpRawStrings: false,
  fencedCode: false,
  blockCommentsAtLineStart: false,
  blockCommentLines: false,
  lineCommentsAtWordStart: false,
  percentLiterals: false,
  questionMarkChars: false,
  lineContinuation: false
};
function withOverlay(scc) {
  const o = overlayFor(scc.name);
  return {
    ...scc,
    extensions: [...scc.extensions, ...o.extraExtensions ?? []],
    shebangs: [...scc.shebangs, ...o.extraShebangs ?? []],
    blockComments: o.blockComments ?? scc.blockComments,
    quotes: [...o.quotes ?? scc.quotes, ...o.extraQuotes ?? []].map((q) => {
      const interpolation = o.interpolation?.[q.start];
      return interpolation === undefined ? q : { ...q, interpolation };
    }),
    category: o.category ?? "programming",
    doc: { line: o.doc?.line ?? [], block: o.doc?.block ?? [] },
    boilerplate: o.boilerplate ?? [],
    boilerplateComments: o.boilerplateComments ?? [],
    boilerplatePrefixes: o.boilerplatePrefixes ?? [],
    codeTokens: o.codeTokens ?? [],
    syntax: { ...NO_SYNTAX_FLAGS, ...o.syntax },
    heredoc: o.heredoc ?? null,
    docstrings: o.docstrings ?? null,
    columnOneComments: o.columnOneComments ?? [],
    insignificantWhitespace: o.insignificantWhitespace ?? null,
    significantWhitespaceLines: o.significantWhitespaceLines ?? [],
    significantLineEndings: o.significantLineEndings ?? false,
    markupExtensions: o.markupExtensions ?? []
  };
}
var index;
function claim2(map, key, language) {
  const preferred = EXTENSION_PREFERENCE[key];
  if (!map.has(key) || preferred === language.name)
    map.set(key, language);
}
function sccLanguages() {
  const split = (row) => SPLIT_LANGUAGES.filter((s) => s.from === row.name);
  return SCC_LANGUAGES.flatMap((row) => {
    const parts = split(row);
    if (parts.length === 0)
      return [row];
    const moved = new Set(parts.flatMap((p) => p.extensions));
    return [
      { ...row, extensions: row.extensions.filter((e) => !moved.has(e)) },
      ...parts.map((p) => ({
        ...row,
        name: p.name,
        extensions: [...p.extensions],
        filenames: [],
        shebangs: []
      }))
    ];
  });
}
function buildIndex() {
  const idx = {
    byName: new Map,
    byFileName: new Map,
    byExtension: new Map,
    byInterpreter: new Map
  };
  for (const scc of sccLanguages()) {
    const language = withOverlay(scc);
    idx.byName.set(language.name, language);
    for (const f of language.filenames)
      claim2(idx.byFileName, f, language);
    for (const e of language.extensions)
      claim2(idx.byExtension, e, language);
    for (const s of language.shebangs)
      claim2(idx.byInterpreter, s, language);
  }
  return idx;
}
function languages() {
  index ??= buildIndex();
  return index;
}
function languageNamed(name) {
  return languages().byName.get(name) ?? null;
}
var basename = (path) => path.slice(path.lastIndexOf("/") + 1);
function detectLanguage(path, firstLine) {
  const idx = languages();
  const lower = path.toLowerCase();
  const pattern = PATH_LANGUAGES.find(([re]) => re.test(lower));
  if (pattern !== undefined)
    return idx.byName.get(pattern[1]) ?? null;
  const base = basename(lower);
  const exact = idx.byFileName.get(base) ?? idx.byExtension.get(base);
  if (exact !== undefined)
    return exact;
  for (let dot = base.indexOf(".");dot >= 0; dot = base.indexOf(".", dot + 1)) {
    const found = idx.byExtension.get(base.slice(dot + 1));
    if (found !== undefined)
      return found;
  }
  const interpreter = firstLine === undefined ? null : shebangInterpreter(firstLine);
  if (interpreter === null)
    return null;
  return idx.byInterpreter.get(interpreter) ?? idx.byInterpreter.get(interpreter.replace(/[\d.]+$/, "")) ?? null;
}
function isShebang(line) {
  return line !== undefined && line.startsWith("#!") && !line.startsWith("#![");
}
function shebangInterpreter(line) {
  if (!isShebang(line))
    return null;
  const words = line.slice(2).trim().split(/\s+/);
  let program = words[0] ?? "";
  if (program.endsWith("/env"))
    program = words.find((w, i) => i > 0 && !w.startsWith("-")) ?? "";
  const name = program.slice(program.lastIndexOf("/") + 1);
  return name === "" ? null : name;
}
var ENDS_IN_WORD = /[\p{L}\p{N}]$/u;
var WORD_CHAR = /[\p{L}\p{N}_]/u;
function lineCommentOpens(language, marker, line, at) {
  if (language.columnOneComments.includes(marker))
    return at === 0;
  if (!ENDS_IN_WORD.test(marker))
    return true;
  const next = line[at + marker.length];
  if (next !== undefined && WORD_CHAR.test(next))
    return false;
  return at === 0 || !WORD_CHAR.test(line[at - 1]);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/lexer.js
function addSpaces(f, line, from, to) {
  const runs = f.spaces;
  if (runs === undefined)
    return;
  for (let k = from;k < to; k += 1) {
    if (line[k] !== " " && line[k] !== "\t")
      continue;
    let end = k + 1;
    while (end < to && (line[end] === " " || line[end] === "\t"))
      end += 1;
    runs.push([k, end]);
    k = end;
  }
}
var [OPEN_PAREN, OPEN_SQUARE, OPEN_CURLY, CLOSE_PAREN, CLOSE_SQUARE, CLOSE_CURLY] = [
  ..."([{)]}"
].map((c) => c.charCodeAt(0));
var BRACKET = /[()[\]{}]/;
function bracketDelta(structure) {
  let delta = 0;
  for (let k = 0;k < structure.length; k += 1) {
    const c = structure.charCodeAt(k);
    if (c === OPEN_PAREN || c === OPEN_SQUARE || c === OPEN_CURLY)
      delta += 1;
    else if (c === CLOSE_PAREN || c === CLOSE_SQUARE || c === CLOSE_CURLY)
      delta -= 1;
  }
  return delta;
}
var NO_TOKENS = [];
function codeSinceDocstring(start, n, f) {
  return (n === start.line ? f.codeText.slice(start.codeBefore) : f.codeText).trim();
}
function endsWithColon(code) {
  let k = code.length - 1;
  while (code[k] === " " || code[k] === "\t")
    k -= 1;
  return code[k] === ":";
}
function docstringOpensHere(st, n, f) {
  if (st.docstring !== null)
    return codeSinceDocstring(st.docstring, n, f) === "";
  if (!f.code)
    return st.starts && st.first;
  if (st.depth + st.brackets !== 0 || !endsWithColon(f.codeText))
    return false;
  return st.starts ? st.rule.owners.test(f.codeText.trimStart()) : st.header;
}
function undoDocstring(start, lines, facts, n, f) {
  for (let k = start.line;k <= n; k += 1) {
    const g = k === n ? f : facts[k];
    g.doc = false;
    g.code = true;
    g.codeText = lines[k];
  }
}
function endStatementLine(st, lines, facts, n, f, inString) {
  const start = st.docstring;
  if (start !== null) {
    const after = codeSinceDocstring(start, n, f);
    if (after === "\\") {
      f.code = n === start.line && f.codeText.slice(0, start.codeBefore).trim() !== "";
    } else if (after !== "") {
      undoDocstring(start, lines, facts, n, f);
      st.docstring = null;
    }
  }
  if (st.starts && f.code) {
    st.header = st.rule.owners.test(lines[n].trimStart());
    st.first = false;
  }
  st.depth = Math.max(0, st.depth + st.brackets);
  st.brackets = 0;
  st.starts = st.depth === 0 && !f.joinsNext && !inString;
  if (st.starts) {
    if (st.header)
      st.first = st.docstring === null && endsWithColon(f.codeText);
    st.header = false;
    st.docstring = null;
  }
}
var tablesCache = new WeakMap;
function tablesOf(language) {
  const cached = tablesCache.get(language);
  if (cached !== undefined)
    return cached;
  const openers = new Map;
  const tokens = [
    ...language.lineComments.map((text) => ({ kind: "line", text })),
    ...language.blockComments.map(([text, close]) => ({ kind: "block", text, close })),
    ...language.quotes.map((quote) => ({ kind: "quote", text: quote.start, quote })),
    ...language.codeTokens.map((text) => ({ kind: "code", text }))
  ];
  for (const t of tokens.filter((t) => t.text !== "").sort((a, b) => b.text.length - a.text.length)) {
    const list = openers.get(t.text[0]);
    if (list === undefined)
      openers.set(t.text[0], [t]);
    else
      list.push(t);
  }
  const { syntax, heredoc } = language;
  const interpolation = language.quotes.find((q) => q.start === '"')?.interpolation;
  const stops = [
    " \t",
    ...openers.keys(),
    ...language.quotes.flatMap((q) => q.interpolation ?? []).map(([o, c]) => o.at(-1) + c),
    syntax.regexLiterals ? "/" : "",
    syntax.charLiterals ? "'" : "",
    syntax.questionMarkChars ? "?" : "",
    syntax.cppRawStrings ? "RuUL" : "",
    syntax.percentLiterals ? "%" : "",
    heredoc !== null ? "<" : ""
  ].join("");
  const tables = {
    openers,
    plainRun: anyBut(stops),
    heredoc: heredoc === null ? null : new RegExp(heredoc.source.replace(/^\^/, ""), `${heredoc.flags}y`),
    interpolation,
    regex: withInterpolation({ start: "/", end: "/" }, interpolation),
    stringRuns: new WeakMap
  };
  tablesCache.set(language, tables);
  return tables;
}
function anyBut(chars) {
  return new RegExp(`[^${chars.replace(/[\\\]^-]/g, "\\$&")}]*`, "y");
}
function stringRun(tables, quote, escape) {
  let run = tables.stringRuns.get(quote);
  if (run === undefined) {
    const stops = [
      quote.end[0],
      escape,
      ...(quote.interpolation ?? []).map(([o]) => o[0]),
      quote.nests === true ? quote.start.at(-1) : ""
    ];
    run = anyBut(stops.join(""));
    tables.stringRuns.set(quote, run);
  }
  return run;
}
function interpolationAt(quote, line, at) {
  return quote.interpolation?.find(([opener]) => line.startsWith(opener, at));
}
function startsDocLine(line, at, markers) {
  return markers.some((m) => line.startsWith(m, at) && line[at + m.length] !== "/");
}
function startsDocBlock(line, at, markers) {
  return markers.some((m) => {
    if (!line.startsWith(m, at))
      return false;
    const next = line[at + m.length];
    return !m.endsWith("*") || next !== "*" && next !== "/";
  });
}
function endsAtLineEnd(language, quote) {
  if (quote.singleLine === true)
    return true;
  return !language.syntax.multilineStrings && quote.start.length === 1 && quote.end.length === 1 && quote.start !== "`";
}
var BEFORE_REGEX = /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\b(?:return|typeof|case|void|in|of|delete|throw|yield|await|when|if|elsif|unless|while|until|and|or|not|then|else|do))$/;
var BEFORE_REGEX_TAIL = 7;
function atExpressionStart(before) {
  return BEFORE_REGEX.test(before.trimEnd().slice(-BEFORE_REGEX_TAIL));
}
var PERCENT_LITERAL = /%([qQwWiIrsx]?)([^\w\s=])/y;
var CLOSING_BRACKET = { "(": ")", "[": "]", "{": "}", "<": ">" };
var PLAIN_PERCENT = /^[qwis]$/;
function regexLength(line, at) {
  let inClass = false;
  for (let i = at + 1;i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "\\")
      i += 1;
    else if (ch === "[")
      inClass = true;
    else if (ch === "]")
      inClass = false;
    else if (ch === "/" && !inClass) {
      REGEX_FLAGS.lastIndex = i + 1;
      REGEX_FLAGS.test(line);
      return REGEX_FLAGS.lastIndex - at;
    }
  }
  return 0;
}
var REGEX_FLAGS = /[a-z]*/y;
var CHAR_LITERAL = /'(?:\\(?:u\{[0-9a-fA-F]{1,6}\}|x[0-9a-fA-F]{2}|.)|[^'\\])'/uy;
var QUESTION_CHAR = /\?(?:\\.|[^\s\\])(?!\w)/y;
var CPP_RAW_STRING = /(?:u8|u|U|L)?R"([^()\\\s]{0,16})\(/y;
var CSHARP_RAW_STRING = /"{3,}/y;
var BRACES_ONLY = /^\s*\{\s*\}\s*$/;
function endsHeredoc(line, word) {
  const t = line.trim();
  return t === word || t.startsWith(word) && /^[;,)]/.test(t.slice(word.length));
}
function heredocWord(opener) {
  for (let k = opener.length - 1;k > 0; k -= 1)
    if (opener[k] !== undefined)
      return opener[k];
  return opener[0];
}
var WORD_BREAK = /[\s;&|()<>]/;
function lexLines(language, lines, options = {}) {
  const tables = tablesOf(language);
  const { openers, plainRun, heredoc: heredocOpener } = tables;
  const escape = language.escape ?? "\\";
  const { syntax } = language;
  let block = null;
  let quote = null;
  let fence = "";
  const templates = [];
  let heredocs = [];
  let heredocsNext = [];
  let docStringAllowed = true;
  const statements = language.docstrings === null ? null : {
    rule: language.docstrings,
    depth: 0,
    brackets: 0,
    starts: true,
    first: true,
    header: false,
    docstring: null
  };
  const facts = [];
  const openQuote = (q, doc) => ({
    quote: q,
    doc,
    depth: 0,
    run: stringRun(tables, q, escape)
  });
  for (let n = 0;n < lines.length; n += 1) {
    const line = lines[n];
    const f = {
      code: false,
      comment: false,
      doc: false,
      codeText: "",
      structure: "",
      startsInString: quote !== null || heredocs.length > 0,
      endsInComment: false,
      bracedComment: false,
      joinsNext: false
    };
    if (options.spaces === true)
      f.spaces = [];
    if (heredocs.length > 0) {
      if (endsHeredoc(line, heredocs[0]))
        heredocs.shift();
      f.code = line.trim() !== "";
      f.codeText = line;
      facts.push(f);
      continue;
    }
    const fenceMark = syntax.fencedCode ? FENCE2.exec(line)?.[1] : undefined;
    if (fenceMark !== undefined) {
      if (fence === "")
        fence = fenceMark;
      else if (fenceMark[0] === fence[0] && fenceMark.length >= fence.length)
        fence = "";
    }
    let i = 0;
    scan:
      while (i < line.length) {
        if (block !== null) {
          const b = block;
          if (syntax.blockCommentLines) {
            if (i === 0 && line.startsWith(b.close))
              block = null;
            f[b.doc ? "doc" : "comment"] = true;
            addSpaces(f, line, i, line.length);
            break;
          }
          if (language.nestedBlocks && line.startsWith(b.open, i)) {
            b.depth += 1;
            i += b.open.length;
          } else if (line.startsWith(b.close, i)) {
            b.depth -= 1;
            i += b.close.length;
            if (b.depth === 0)
              block = null;
          } else if (line[i] === " " || line[i] === "\t") {
            let j = i + 1;
            while (line[j] === " " || line[j] === "\t")
              j += 1;
            addSpaces(f, line, i, j);
            i = j;
            continue;
          } else {
            const close = line.indexOf(b.close, i + 1);
            const open = language.nestedBlocks ? line.indexOf(b.open, i + 1) : -1;
            const to = Math.min(close < 0 ? line.length : close, open < 0 ? line.length : open);
            addSpaces(f, line, i, to);
            i = to;
          }
          f[b.doc ? "doc" : "comment"] = true;
          continue;
        }
        if (quote !== null) {
          const q = quote;
          let piece;
          const code = interpolationAt(q.quote, line, i);
          if (q.quote.raw !== true && line[i] === escape) {
            piece = line.slice(i, i + 2);
          } else if (code !== undefined) {
            templates.push({ within: q, open: code[0].at(-1), close: code[1], depth: 0 });
            quote = null;
            f.code = true;
            f.codeText += code[0];
            f.structure += '"';
            i += code[0].length;
            continue;
          } else if (q.quote.doubledEnd === true && line.startsWith(q.quote.end.repeat(2), i)) {
            piece = q.quote.end.repeat(2);
          } else if (line.startsWith(q.quote.end, i)) {
            piece = q.quote.end;
            if (q.depth > 0)
              q.depth -= 1;
            else {
              quote = null;
              if (!q.doc)
                f.structure += '"';
            }
          } else if (q.quote.nests === true && line[i] === q.quote.start.at(-1)) {
            piece = line[i];
            q.depth += 1;
          } else {
            q.run.lastIndex = i + 1;
            q.run.test(line);
            piece = line.slice(i, q.run.lastIndex);
          }
          if (q.doc)
            f.doc = true;
          else {
            f.code = true;
            f.codeText += piece;
          }
          i += piece.length;
          continue;
        }
        const ch = line[i];
        if (ch === " " || ch === "\t") {
          let j = i + 1;
          while (line[j] === " " || line[j] === "\t")
            j += 1;
          addSpaces(f, line, i, j);
          f.codeText += line.slice(i, j);
          i = j;
          continue;
        }
        if (fence !== "" || fenceMark !== undefined) {
          f.code = true;
          f.codeText += line.slice(i);
          addSpaces(f, line, i, line.length);
          break;
        }
        const frame = templates.at(-1);
        if (frame !== undefined && (ch === frame.open || ch === frame.close)) {
          if (ch === frame.open)
            frame.depth += 1;
          else if (frame.depth > 0)
            frame.depth -= 1;
          else {
            templates.pop();
            quote = frame.within;
          }
          f.code = true;
          f.codeText += ch;
          f.structure += quote === null ? ch : '"';
          if (statements !== null && quote === null)
            statements.brackets += bracketDelta(ch);
          i += 1;
          continue;
        }
        let opener = null;
        if (ch === "<" && heredocOpener !== null) {
          heredocOpener.lastIndex = i;
          opener = heredocOpener.exec(line);
        }
        if (opener !== null) {
          heredocsNext.push(heredocWord(opener));
          f.code = true;
          f.codeText += opener[0];
          f.structure += '""';
          i += opener[0].length;
          continue;
        }
        const literal = ch === "/" || ch === "'" || ch === "?" ? literalLength(language, line, i, f.codeText) : 0;
        if (literal > 0) {
          f.code = true;
          f.codeText += line.slice(i, i + literal);
          f.structure += '""';
          i += literal;
          continue;
        }
        const literalQuote = ch === "%" || ch === "/" ? openingLiteral(language, tables, line, i, f.codeText) : null;
        if (literalQuote !== null) {
          quote = openQuote(literalQuote, false);
          f.code = true;
          f.codeText += literalQuote.start;
          f.structure += '"';
          i += literalQuote.start.length;
          continue;
        }
        let raw = null;
        if (syntax.cppRawStrings && (ch === "R" || ch === "u" || ch === "U" || ch === "L")) {
          CPP_RAW_STRING.lastIndex = i;
          raw = CPP_RAW_STRING.exec(line);
          if (raw !== null) {
            quote = openQuote({ start: raw[0], end: `)${raw[1]}"`, raw: true }, false);
          }
        } else if (syntax.csharpRawStrings && ch === '"') {
          CSHARP_RAW_STRING.lastIndex = i;
          raw = CSHARP_RAW_STRING.exec(line);
          if (raw !== null)
            quote = openQuote({ start: raw[0], end: raw[0], raw: true }, false);
        }
        if (raw !== null) {
          f.code = true;
          f.codeText += raw[0];
          f.structure += '"';
          i += raw[0].length;
          continue;
        }
        for (const t of openers.get(ch) ?? NO_TOKENS) {
          if (!line.startsWith(t.text, i))
            continue;
          if (t.kind === "line") {
            if (syntax.lineCommentsAtWordStart && i > 0 && !WORD_BREAK.test(line[i - 1]))
              continue;
            if (!lineCommentOpens(language, t.text, line, i))
              continue;
            f[startsDocLine(line, i, language.doc.line) ? "doc" : "comment"] = true;
            addSpaces(f, line, i, line.length);
            break scan;
          }
          if (t.kind === "code") {
            f.code = true;
            f.codeText += t.text;
            f.structure += t.text;
            if (statements !== null)
              statements.brackets += bracketDelta(t.text);
            i += t.text.length;
            continue scan;
          }
          if (t.kind === "block") {
            if (syntax.blockCommentsAtLineStart && line.slice(0, i).trim() !== "")
              continue;
            if (syntax.blockCommentLines && i !== 0)
              continue;
            const doc = startsDocBlock(line, i, language.doc.block);
            block = { open: t.text, close: t.close, depth: 1, doc };
            f[doc ? "doc" : "comment"] = true;
            if (syntax.blockCommentLines) {
              addSpaces(f, line, i, line.length);
              break scan;
            }
          } else {
            const doc = t.quote.doc === true && (statements === null ? !f.code && docStringAllowed : docstringOpensHere(statements, n, f));
            quote = openQuote(t.quote, doc);
            if (doc) {
              f.doc = true;
              if (statements !== null && statements.docstring === null) {
                statements.docstring = { line: n, codeBefore: f.codeText.length };
                statements.first = false;
              }
            } else {
              f.code = true;
              f.codeText += t.text;
              f.structure += '"';
            }
          }
          i += t.text.length;
          continue scan;
        }
        const prefixes = f.code ? undefined : statements?.rule.prefixes;
        if (prefixes !== undefined) {
          prefixes.lastIndex = i;
          if (prefixes.test(line) && docstringOpensHere(statements, n, f)) {
            i = prefixes.lastIndex;
            continue;
          }
        }
        plainRun.lastIndex = i + 1;
        plainRun.test(line);
        const run = line.slice(i, plainRun.lastIndex);
        f.code = true;
        f.codeText += run;
        f.structure += run;
        if (statements !== null && BRACKET.test(run))
          statements.brackets += bracketDelta(run);
        i += run.length;
      }
    if (quote !== null && endsAtLineEnd(language, quote.quote) && !line.endsWith(escape)) {
      quote = null;
    }
    if (syntax.lineContinuation && line.endsWith("\\")) {
      f.joinsNext = quote === null && block === null && f.code && f.codeText.endsWith("\\");
    }
    if (statements !== null) {
      endStatementLine(statements, lines, facts, n, f, quote !== null);
    } else if (f.code)
      docStringAllowed = f.codeText.trimEnd().endsWith(":");
    f.endsInComment = block !== null;
    f.bracedComment = f.code && (f.comment || f.doc) && BRACES_ONLY.test(f.structure);
    heredocs = heredocsNext;
    heredocsNext = [];
    facts.push(f);
  }
  return facts;
}
function literalLength(language, line, at, before) {
  const ch = line[at];
  if (language.syntax.regexLiterals && ch === "/" && line[at + 1] !== "/" && line[at + 1] !== "*") {
    return atExpressionStart(before) ? regexLength(line, at) : 0;
  }
  if (language.syntax.charLiterals && ch === "'") {
    CHAR_LITERAL.lastIndex = at;
    return CHAR_LITERAL.test(line) ? CHAR_LITERAL.lastIndex - at : 0;
  }
  if (language.syntax.questionMarkChars && ch === "?" && atExpressionStart(before)) {
    QUESTION_CHAR.lastIndex = at;
    return QUESTION_CHAR.test(line) ? QUESTION_CHAR.lastIndex - at : 0;
  }
  return 0;
}
function openingLiteral(language, tables, line, at, before) {
  const { syntax } = language;
  if (line[at] === "/") {
    if (!syntax.regexLiterals || !syntax.multilineStrings || !atExpressionStart(before))
      return null;
    return tables.regex;
  }
  if (!syntax.percentLiterals || !atExpressionStart(before))
    return null;
  PERCENT_LITERAL.lastIndex = at;
  const m = PERCENT_LITERAL.exec(line);
  if (m === null)
    return null;
  const [start, type, delimiter] = m;
  const close = CLOSING_BRACKET[delimiter];
  const quote = close === undefined ? { start, end: delimiter } : { start, end: close, nests: true };
  return PLAIN_PERCENT.test(type) ? quote : withInterpolation(quote, tables.interpolation);
}
function withInterpolation(quote, interpolation) {
  return interpolation === undefined ? quote : { ...quote, interpolation };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/diff/categories.js
var CHANGE_CATEGORIES = [
  "generated",
  "vendored",
  "non-text",
  "deleted",
  "added",
  "renamed",
  "mode",
  "dependencies",
  "instructions",
  "docs",
  "tests",
  "formatting",
  "config",
  "comments",
  "boilerplate",
  "logic"
];
var VERSIONISH = /^(?:[\^~<>=*]|\d|workspace:|npm:|github:|git\+|file:|link:|catalog:)/;
var PACKAGE_JSON_ENTRY = /^\s*"([^"]+)"\s*:\s*"([^"]*)"\s*,?\s*$/;
var CARGO_VERSION = /(?:^|[{,])\s*version\s*=\s*"([^"]+)"/;
var CARGO_NOT_DEPENDENCY = new Set([
  "name",
  "version",
  "edition",
  "license",
  "description",
  "authors",
  "repository",
  "homepage",
  "readme",
  "rust-version",
  "resolver",
  "path",
  "publish",
  "license-file",
  "documentation",
  "build",
  "links",
  "default-run",
  "workspace",
  "opt-level",
  "debug",
  "strip",
  "lto",
  "panic",
  "split-debuginfo"
]);
var PACKAGE_JSON_SECTIONS = new Set([
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
  "overrides",
  "resolutions",
  "catalog"
]);
var PACKAGE_JSON_NOT_DEPENDENCY = new Set([
  "version",
  "url",
  "node",
  "npm",
  "bun",
  "pnpm",
  "yarn",
  "vscode"
]);
var CARGO_SECTION = /^\s*\[+\s*([^\]]+?)\s*\]+/;
var CARGO_DEPENDENCY_TABLE = /(?:^|\.)(?:dev-|build-)?dependencies$/;
function sectionAt(manifest, fileLines, at) {
  const indent = (l) => l.length - l.trimStart().length;
  const own = indent(fileLines[at - 1] ?? "");
  for (let i = at - 2;i >= 0; i -= 1) {
    const line = fileLines[i];
    if (manifest === "Cargo.toml") {
      const header = CARGO_SECTION.exec(line);
      if (header !== null)
        return header[1].replace(/\s+/g, "");
    } else if (indent(line) < own) {
      return /^\s*"([^"]+)"\s*:\s*\{/.exec(line)?.[1] ?? "";
    }
  }
  return;
}
function isDependencySection(manifest, section) {
  return manifest === "Cargo.toml" ? CARGO_DEPENDENCY_TABLE.test(section) : PACKAGE_JSON_SECTIONS.has(section);
}
var CARGO_ANY_ENTRY = /^\s*([A-Za-z0-9_-]+)\s*=\s*("([^"]*)"|\{.*\})\s*$/;
function dependencyEntries(manifest, lines, text) {
  const fileLines = text === null ? null : splitLines(text);
  const out = [];
  for (const line of lines) {
    const section = fileLines === null ? undefined : sectionAt(manifest, fileLines, line.at);
    const entry = section === undefined ? guessedEntry(manifest, line.text) : sectionEntry(manifest, section, line.text);
    if (entry !== null)
      out.push(entry);
  }
  return out;
}
function parseEntry(manifest, line) {
  if (manifest === "package.json") {
    const m = PACKAGE_JSON_ENTRY.exec(line);
    return m === null ? null : { name: m[1], version: m[2], value: m[2] };
  }
  const m = CARGO_ANY_ENTRY.exec(line);
  if (m === null)
    return null;
  return { name: m[1], version: m[3] ?? CARGO_VERSION.exec(m[2])?.[1], value: m[2] };
}
function sectionEntry(manifest, section, line) {
  if (!isDependencySection(manifest, section)) {
    const table = /\.([^.]+)$/.exec(section);
    const m = CARGO_VERSION.exec(line);
    const parent = table === null ? "" : section.slice(0, -table[0].length);
    return manifest === "Cargo.toml" && m !== null && isDependencySection(manifest, parent) ? { name: table[1], version: m[1] } : null;
  }
  const e = parseEntry(manifest, line);
  return e === null ? null : { name: e.name, version: e.version ?? e.value.replace(/\s+/g, " ") };
}
function guessedEntry(manifest, line) {
  const e = parseEntry(manifest, line);
  const version = e?.version ?? "";
  const notDependency = manifest === "package.json" ? PACKAGE_JSON_NOT_DEPENDENCY : CARGO_NOT_DEPENDENCY;
  if (e === null || !VERSIONISH.test(version) || notDependency.has(e.name))
    return null;
  return { name: e.name, version };
}
function dependencyChange(f, sides = { before: null, after: null }) {
  const manifest = basename(f.path);
  if (manifest !== "package.json" && manifest !== "Cargo.toml")
    return null;
  const added = dependencyEntries(manifest, f.added, sides.after);
  const removed = dependencyEntries(manifest, f.removed, sides.before);
  const before = new Map(removed.map((e) => [e.name, e.version]));
  const after = new Map(added.map((e) => [e.name, e.version]));
  const change = { file: f.path, added: [], removed: [], bumped: [] };
  for (const e of added) {
    const from = before.get(e.name);
    if (from === undefined)
      change.added.push(e);
    else if (from !== e.version)
      change.bumped.push({ name: e.name, from, to: e.version });
  }
  for (const e of removed)
    if (!after.has(e.name))
      change.removed.push(e);
  return change.added.length + change.removed.length + change.bumped.length === 0 ? null : change;
}
var WORD = /[\p{L}\p{N}_$]/u;
var OPERATOR = /[-+*/%<>=!&|^~?:.]/;
var CSS_LOOSE_BEFORE = /[{};,>~(:]/;
var CSS_LOOSE_AFTER = /[{};,>~)]/;
var WHITESPACE = /[ \t]/g;
function insignificant(rule, markup, text, start, end) {
  const a = text[start - 1];
  const b = text[end];
  if (a === "\\")
    return false;
  if (b === undefined)
    return true;
  if (rule === null)
    return false;
  if (a === undefined)
    return true;
  if (markup && (a === ">" && text[start - 2] !== "=" || b === "<"))
    return false;
  if (WORD.test(a) && WORD.test(b) || OPERATOR.test(a) && OPERATOR.test(b))
    return false;
  return rule === "between-tokens" || CSS_LOOSE_BEFORE.test(a) || CSS_LOOSE_AFTER.test(b);
}
function rigid(language, line) {
  return line.at === 1 && isShebang(lexedText(line)) || language.significantWhitespaceLines.some((r) => r.test(line.text));
}
function squeezed(rule, markup, text, facts) {
  let out = "";
  let from = 0;
  for (const [start, end] of facts.spaces ?? []) {
    if (!insignificant(rule, markup, text, start, end))
      continue;
    out += text.slice(from, start);
    from = end;
  }
  return out + text.slice(from);
}
function lexedText(l) {
  return l.at === 1 ? stripBom(l.text) : l.text;
}
function sideFacts(language, blocks, fileLines) {
  if (fileLines !== null) {
    const lexed = lexLines(language, fileLines, { spaces: true });
    return blocks.map((b) => b.map((l) => lexed[l.at - 1]));
  }
  const alone = blocks.map((b) => lexLines(language, [...b.map(lexedText), ""], { spaces: true }));
  if (alone.some((facts) => facts.slice(1).some((f) => f.startsInString)))
    return null;
  return alone.map((facts) => facts.slice(0, -1));
}
function withoutTrailing(text) {
  return text.replace(/(?<![\\ \t])[ \t]+$/, "");
}
var JSX_TAG = /<\/|\/>/;
function isFormattingOnly(f, facts) {
  const language = facts.language === null ? null : languageNamed(facts.language);
  if (f.blocks.length === 0)
    return false;
  const bare = (l) => l.text.replace(WHITESPACE, "");
  const paired = f.blocks.every((b) => b.added.length === b.removed.length && b.added.length > 0 && b.added.every((line, i) => {
    const was = b.removed[i];
    if ((language?.significantLineEndings ?? true) && line.cr !== was.cr)
      return false;
    return bare(line) === bare(was);
  }));
  if (!paired)
    return false;
  if (language === null) {
    return f.blocks.every((b) => b.added.every((line, i) => withoutTrailing(line.text) === withoutTrailing(b.removed[i].text)));
  }
  const removed = f.blocks.map((b) => b.removed);
  const added = f.blocks.map((b) => b.added);
  const beforeLines = facts.before == null ? null : splitLines(facts.before);
  const afterLines = facts.after == null ? null : splitLines(facts.after);
  const matching = (lines, blocks) => lines !== null && blocks.every((b) => linesMatch(lines, b)) ? lines : null;
  const beforeWhole = matching(beforeLines, removed);
  const afterWhole = matching(afterLines, added);
  const whole = beforeWhole !== null && afterWhole !== null;
  const before = sideFacts(language, removed, beforeWhole);
  const after = sideFacts(language, added, afterWhole);
  if (before === null || after === null)
    return false;
  const path = f.path.toLowerCase();
  const markup = whole && language.markupExtensions.some((e) => path.endsWith(`.${e}`)) && (JSX_TAG.test(facts.before) || JSX_TAG.test(facts.after));
  return f.blocks.every((b, k) => b.added.every((line, i) => {
    const was = b.removed[i];
    const rule = !whole || rigid(language, line) || rigid(language, was) ? null : language.insignificantWhitespace;
    return squeezed(rule, markup, lexedText(line), after[k][i]) === squeezed(rule, markup, lexedText(was), before[k][i]);
  }));
}
function categorizeChange(f, facts) {
  const { group } = facts;
  if (isUnreviewed(group))
    return group;
  if (f.binary || f.entry !== "file")
    return "non-text";
  if (f.status === "deleted")
    return "deleted";
  if (f.status === "added")
    return "added";
  if (f.status === "renamed")
    return "renamed";
  if (facts.dependencies !== null)
    return "dependencies";
  if (group === "instructions" || group === "docs" || group === "tests")
    return group;
  const changed = f.added.length + f.removed.length > 0;
  if (!changed)
    return "mode";
  const only = (allowed) => [...facts.added, ...facts.removed].every((k) => allowed.includes(k));
  if (isFormattingOnly(f, facts) || only(["blank"]))
    return "formatting";
  if (group === "other")
    return "config";
  if (only(["comment", "doc", "blank"]))
    return "comments";
  if (only(["boilerplate", "blank"]))
    return "boilerplate";
  return "logic";
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/diff/operations.js
var OPERATIONS = ["added", "removed", "changed", "moved"];
var MOVE_MIN_ALNUM = 20;
var MAX_CANDIDATES = 64;
var alnum = (text) => text.replace(/[^\p{L}\p{N}]/gu, "").length;
function pairLines(files, include = () => true, options = {}) {
  const operations = files.map((f) => ({
    added: f.added.map(() => "added"),
    removed: f.removed.map(() => "removed")
  }));
  const pairs = [];
  const trimmed = files.map((f) => include(f) ? { added: f.added.map((l) => l.text.trim()), removed: f.removed.map((l) => l.text.trim()) } : { added: [], removed: [] });
  const runs = markMoves(files, trimmed, include, operations, pairs);
  const threshold = options.editedMoveSimilarity === undefined ? EDITED_MOVE_SIMILARITY : options.editedMoveSimilarity;
  if (threshold !== null) {
    for (const run of runs)
      extendMove(files, trimmed, run, threshold, operations, pairs);
  }
  const block = {
    floor: options.changedSimilarity ?? CHANGED_SIMILARITY,
    work: options.pairingWork ?? PAIRING_WORK
  };
  for (const [fi, f] of files.entries()) {
    if (include(f))
      pairChanges(f, fi, trimmed[fi], block, operations[fi], pairs);
  }
  return { operations, pairs };
}
var follows = (lines, start, j) => lines[start + j] !== undefined && lines[start + j].at === lines[start].at + j;
function markMoves(files, trimmed, include, ops, pairs) {
  const addedAt = new Map;
  for (const [fi, f] of files.entries()) {
    if (!include(f))
      continue;
    for (const [index, key] of trimmed[fi].added.entries()) {
      if (key === "")
        continue;
      const list = addedAt.get(key);
      if (list === undefined)
        addedAt.set(key, [{ file: fi, index }]);
      else
        list.push({ file: fi, index });
    }
  }
  const runs = [];
  for (const [fi, f] of files.entries()) {
    if (!include(f))
      continue;
    const removed = f.removed;
    const removedKeys = trimmed[fi].removed;
    let k = 0;
    while (k < removed.length) {
      const candidates = [];
      for (const c of addedAt.get(removedKeys[k]) ?? []) {
        if (ops[c.file].added[c.index] !== "added")
          continue;
        candidates.push(c);
        if (candidates.length === MAX_CANDIDATES)
          break;
      }
      let best = null;
      for (const c of candidates) {
        const target = files[c.file].added;
        const targetKeys = trimmed[c.file].added;
        let length = 0;
        while (follows(removed, k, length) && follows(target, c.index, length) && ops[fi].removed[k + length] === "removed" && ops[c.file].added[c.index + length] === "added" && !(c.file === fi && target[c.index + length].block === removed[k + length].block) && removedKeys[k + length] === targetKeys[c.index + length]) {
          length += 1;
        }
        if (length > (best?.length ?? 0))
          best = { at: c, length };
      }
      const run = best === null ? [] : removedKeys.slice(k, k + best.length);
      if (best !== null && alnum(run.join("")) >= MOVE_MIN_ALNUM) {
        for (let j = 0;j < best.length; j += 1) {
          ops[fi].removed[k + j] = "moved";
          ops[best.at.file].added[best.at.index + j] = "moved";
          pairs.push({
            removed: { file: fi, index: k + j },
            added: { file: best.at.file, index: best.at.index + j },
            operation: "moved",
            by: "move"
          });
        }
        runs.push({ removed: { file: fi, index: k }, added: best.at, length: best.length });
        k += best.length;
      } else {
        k += 1;
      }
    }
  }
  return runs;
}
var EDITED_MOVE_SIMILARITY = 0.6;
function extendMove(files, trimmed, run, threshold, ops, pairs) {
  const from = files[run.removed.file].removed;
  const to = files[run.added.file].added;
  const fromKeys = trimmed[run.removed.file].removed;
  const toKeys = trimmed[run.added.file].added;
  const fromOps = ops[run.removed.file].removed;
  const toOps = ops[run.added.file].added;
  const tryPair = (r, a, step) => {
    const rLine = from[r];
    const aLine = to[a];
    if (rLine === undefined || aLine === undefined)
      return false;
    if (rLine.at !== from[r - step].at + step || aLine.at !== to[a - step].at + step)
      return false;
    if (fromOps[r] !== "removed" || toOps[a] !== "added")
      return false;
    if (similarity(profile(fromKeys[r]), profile(toKeys[a]), threshold) < threshold)
      return false;
    const operation = fromKeys[r] === toKeys[a] ? "moved" : "changed";
    fromOps[r] = operation;
    toOps[a] = operation;
    pairs.push({
      removed: { file: run.removed.file, index: r },
      added: { file: run.added.file, index: a },
      operation,
      by: "edited-move"
    });
    return true;
  };
  for (let j = run.length;tryPair(run.removed.index + j, run.added.index + j, 1); j += 1)
    ;
  for (let j = 1;tryPair(run.removed.index - j, run.added.index - j, -1); j += 1)
    ;
}
function pairChanges(f, fi, trimmed, settings, ops, pairs) {
  const free = (count, offset, side, plain) => Array.from({ length: count }, (_, j) => offset + j).filter((i) => side[i] === plain);
  let addedIndex = 0;
  let removedIndex = 0;
  for (const b of f.blocks) {
    const removed = free(b.removed.length, removedIndex, ops.removed, "removed");
    const added = free(b.added.length, addedIndex, ops.added, "added");
    const pairing = pairBySimilarity(removed.map((i) => trimmed.removed[i]), added.map((i) => trimmed.added[i]), settings);
    for (const [r, a] of pairing) {
      ops.removed[removed[r]] = "changed";
      ops.added[added[a]] = "changed";
      pairs.push({
        removed: { file: fi, index: removed[r] },
        added: { file: fi, index: added[a] },
        operation: "changed",
        by: "block"
      });
    }
    removedIndex += b.removed.length;
    addedIndex += b.added.length;
  }
}
var CHANGED_SIMILARITY = 0.3;
var MAX_PAIRING = 64;
var PAIRING_WORK = 32;
function profile(text) {
  const bigrams = new Uint32Array(Math.max(0, text.length - 1));
  for (let i = 0;i < bigrams.length; i += 1) {
    bigrams[i] = text.charCodeAt(i) * 65536 + text.charCodeAt(i + 1);
  }
  return { text, bigrams: bigrams.sort() };
}
function similarity(a, b, floor) {
  if (a.text === b.text)
    return 1;
  const x = a.bigrams;
  const y = b.bigrams;
  const total = x.length + y.length;
  if (total === 0)
    return 0;
  if (2 * Math.min(x.length, y.length) / total < floor)
    return 0;
  let shared = 0;
  let i = 0;
  let j = 0;
  while (i < x.length && j < y.length) {
    const u = x[i];
    const v = y[j];
    if (u === v) {
      shared += 1;
      i += 1;
      j += 1;
    } else if (u < v)
      i += 1;
    else
      j += 1;
  }
  return 2 * shared / total;
}
function pairBySimilarity(removed, added, { floor, work }) {
  const count = Math.min(removed.length, added.length);
  if (count === 0)
    return [];
  const small = removed.length <= MAX_PAIRING && added.length <= MAX_PAIRING;
  const all = small || removed.length * added.length <= work * (removed.length + added.length);
  if (!all && work <= 0) {
    const pairs = [];
    for (let j = 0;j < count; j += 1) {
      if (floor <= 0 || similarity(profile(removed[j]), profile(added[j]), floor) >= floor) {
        pairs.push([j, j]);
      }
    }
    return pairs;
  }
  const addedProfiles = added.map(profile);
  const scored = [];
  for (const [r, text] of removed.entries()) {
    const p = profile(text);
    const centre = (r + 0.5) * added.length / removed.length - 0.5;
    const from = all ? 0 : Math.max(0, Math.round(centre) - work);
    const to = all ? added.length : Math.min(added.length, Math.round(centre) + work + 1);
    for (let a = from;a < to; a += 1) {
      const score = similarity(p, addedProfiles[a], floor);
      if (score >= floor)
        scored.push({ r, a, score, off: Math.abs(a - centre) });
    }
  }
  scored.sort((x, y) => y.score - x.score || x.off - y.off || x.r - y.r || x.a - y.a);
  const usedRemoved = new Set;
  const usedAdded = new Set;
  const pairs = [];
  for (const { r, a } of scored) {
    if (pairs.length === count)
      break;
    if (usedRemoved.has(r) || usedAdded.has(a))
      continue;
    usedRemoved.add(r);
    usedAdded.add(a);
    pairs.push([r, a]);
  }
  return pairs;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/splice.js
var STATS_SECTION = {
  start: "<!-- code-stats:start -->",
  end: "<!-- code-stats:end -->",
  heading: "## Change statistics"
};
var COMMENT_LINE = /^<!--.*-->\s*$/;
function markerLines(body, marker) {
  const at = [];
  let fence = "";
  let offset = 0;
  for (const line of body.split(`
`)) {
    const open = FENCE2.exec(line)?.[1];
    if (fence === "") {
      if (open !== undefined)
        fence = open;
      else if (line.replace(/\r$/, "") === marker)
        at.push(offset);
    } else if (open !== undefined && open[0] === fence[0] && open.length >= fence.length && line.trim() === open) {
      fence = "";
    }
    offset += line.length + 1;
  }
  return { at, openFence: fence };
}
var OWN_MARKER = /^<!-- code-stats:/;
function spliceSection(body, block, section) {
  if (body.includes(`\r
`)) {
    return spliceLf(body.replace(/\r\n/g, `
`), block, section).replace(/\n/g, `\r
`);
  }
  return spliceLf(body, block, section);
}
function spliceLf(body, block, section) {
  const starts = markerLines(body, section.start).at;
  const ends = markerLines(body, section.end);
  for (const end of ends.at) {
    const start = starts.filter((s) => s < end).at(-1);
    if (start !== undefined) {
      return body.slice(0, start) + block + body.slice(end + section.end.length);
    }
  }
  const heading = markerLines(body, section.heading).at[0];
  if (heading !== undefined) {
    const lineEnd = body.indexOf(`
`, heading);
    const at = lineEnd < 0 ? body.length : lineEnd;
    return `${body.slice(0, at)}

${block}${lineEnd < 0 ? `
` : body.slice(at)}`;
  }
  const text = `${section.heading}

${block}`;
  if (ends.openFence !== "")
    return `${body.trimEnd()}
${ends.openFence}

${text}
`;
  const lines = body.split(`
`);
  let last = lines.length - 1;
  while (last >= 0 && lines[last].trim() === "")
    last -= 1;
  let footer = last + 1;
  while (footer > 0 && COMMENT_LINE.test(lines[footer - 1]) && !OWN_MARKER.test(lines[footer - 1])) {
    footer -= 1;
  }
  if (footer <= last) {
    const head = lines.slice(0, footer).join(`
`).trimEnd();
    const tail = lines.slice(footer).join(`
`);
    return head === "" ? `${text}

${tail}` : `${head}

${text}

${tail}`;
  }
  const trimmed = body.trimEnd();
  return trimmed === "" ? `${text}
` : `${trimmed}

${text}
`;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/render.js
var KIND_LABEL = {
  logic: "Logic",
  boilerplate: "Boilerplate",
  comment: "Comments",
  doc: "Docs",
  blank: "Blank"
};
var KIND_HEADERS = CONTENT_KINDS.map((k) => KIND_LABEL[k]);
var GROUP_LABEL = {
  source: "Source",
  tests: "Tests",
  docs: "Docs",
  instructions: "Instructions",
  other: "Other",
  generated: "Generated",
  vendored: "Vendored"
};
var short = (sha) => sha === null ? "" : ` (${sha.slice(0, 12)})`;
var kindCells = (c) => CONTENT_KINDS.map((k) => c === null ? "-" : String(c[k]));
var LANGUAGES_SHOWN = 12;
function sumCounts(rows) {
  const sum = emptyKindCounts();
  for (const r of rows)
    addKindCounts(sum, r.kinds);
  return sum;
}
function renderCount(r, options = {}) {
  const where = r.paths.length === 0 ? "" : ` under ${r.paths.map(code).join(", ")}`;
  const out = [`## Lines of code: ${r.source.label}${short(r.source.commit)}${where}`, ""];
  const shown = options.detail === true ? r.languages : r.languages.slice(0, LANGUAGES_SHOWN);
  const rest = r.languages.slice(shown.length);
  const files = (rows) => String(rows.reduce((n, l) => n + l.files, 0));
  const lines = (rows) => String(rows.reduce((n, l) => n + l.lines, 0));
  const rows = shown.map((l) => [
    cell(l.language ?? "(unknown)"),
    String(l.files),
    ...kindCells(l.kinds),
    String(l.lines)
  ]);
  if (rest.length > 0) {
    rows.push([
      `${rest.length} more languages`,
      files(rest),
      ...kindCells(sumCounts(rest)),
      lines(rest)
    ]);
  }
  const total = CONTENT_KINDS.reduce((n, k) => n + r.kinds[k], 0);
  rows.push([bold("Total"), bold(files(r.languages)), ...kindCells(r.kinds).map(bold), bold(total)]);
  out.push(...table(["Language", "Files", ...KIND_HEADERS, "Lines"], "lrrrrrrr", rows));
  const groupRows = FILE_GROUPS.filter((g) => r.groups[g].files > 0).map((g) => {
    const s = r.groups[g];
    return [GROUP_LABEL[g], String(s.files), ...kindCells(s.kinds), String(s.lines)];
  });
  out.push("", ...table(["File group", "Files", ...KIND_HEADERS, "Lines"], "lrrrrrrr", groupRows));
  out.push("", "_Generated and vendored files are counted by lines only._");
  if (r.fileList !== null) {
    const fileRows = r.fileList.map((f) => [
      codeCell(f.path),
      cell(f.language ?? "(unknown)"),
      f.group,
      ...kindCells(f.kinds),
      String(f.lines)
    ]);
    out.push("", ...table(["File", "Language", "Group", ...KIND_HEADERS, "Lines"], "lllrrrrrr", fileRows));
  }
  if (r.skipped.length > 0) {
    const counts = new Map;
    for (const s of r.skipped)
      counts.set(s.reason, (counts.get(s.reason) ?? 0) + 1);
    out.push("", `_Not read: ${[...counts].map(([why, n]) => `${n} ${why}`).join(", ")}._`);
  }
  out.push(...notes(r.notes));
  return out.join(`
`);
}
var OPERATION_COLUMNS = ["added", "changed", "moved", "removed"];
function kindOperationRows(counts) {
  const total = Object.fromEntries(OPERATIONS.map((o) => [o, CONTENT_KINDS.reduce((n, k) => n + counts[k][o], 0)]));
  const row = (c) => [
    ...OPERATION_COLUMNS.map((o) => c[o]),
    signed(c.added - c.removed)
  ];
  return [
    ...CONTENT_KINDS.map((k) => [KIND_LABEL[k], ...row(counts[k]).map(String)]),
    [bold("Total"), ...row(total).map(bold)]
  ];
}
function renderDiff(r, options = {}) {
  const detail = options.detail === true;
  const out = [STATS_SECTION.start, ""];
  out.push(...table(["Lines", "Added", "Changed", "Moved", "Removed", "Net"], "lrrrrr", kindOperationRows(r.kindOperations)));
  const groupRows = FILE_GROUPS.filter((g) => r.groups[g].files > 0).map((g) => {
    const s = r.groups[g];
    return [GROUP_LABEL[g], String(s.files), String(s.added), String(s.removed)];
  });
  if (groupRows.length === 0)
    groupRows.push(["_no changed files_", "0", "0", "0"]);
  out.push("", ...table(["File group", "Files", "Added", "Removed"], "lrrr", groupRows));
  out.push("", "_A changed or moved line replaces a removed one and counts once. Generated, vendored and " + "non-text files are counted in the file-group table only._");
  if (r.files > 0) {
    out.push("", "### Code summary", "", ...categoryTable(r, detail));
    out.push(...dependencyLines(r), ...apiLines(r, detail), ...complexityLines(r, detail));
    if (detail)
      out.push(...fileDetail(r));
  }
  out.push(...notes(r.notes), "", STATS_SECTION.end);
  return out.join(`
`);
}
function categoryTable(r, detail) {
  return table(["Change category", "Files", "Added", "Removed", "Largest"], "lrrrl", r.categories.map((c) => [
    c.category,
    String(c.files),
    String(c.added),
    String(c.removed),
    c.top.slice(0, detail ? 5 : 2).map(codeCell).join(", ")
  ]));
}
function dependencyLines(r) {
  return r.dependencies.flatMap((d) => {
    const parts = [];
    if (d.added.length > 0) {
      parts.push(`added ${d.added.map((e) => code(`${e.name}@${e.version}`)).join(", ")}`);
    }
    if (d.removed.length > 0)
      parts.push(`removed ${d.removed.map((e) => code(e.name)).join(", ")}`);
    if (d.bumped.length > 0) {
      parts.push(`bumped ${d.bumped.map((e) => code(`${e.name} ${e.from} -> ${e.to}`)).join(", ")}`);
    }
    return ["", `**Dependencies** ${code(d.file)}: ${parts.join("; ")}`];
  });
}
function skippedLine(r, note) {
  if (note !== null && r.notes.includes(note))
    return "_Skipped: see the note below._";
  return `_Skipped: ${note ?? "unavailable"}_`;
}
var API_FILES_SHOWN = 6;
var API_NAMES_SHOWN = 10;
function apiLines(r, detail) {
  const out = ["", "**Exported API**", ""];
  if (r.api.status === "skipped")
    return [...out, skippedLine(r, r.api.note)];
  if (r.api.changes.length === 0)
    return [...out, "_No exported-surface changes found._"];
  const cap = detail ? Infinity : API_FILES_SHOWN;
  const rows = [...r.api.changes].sort((a, b) => Number(b.entry) - Number(a.entry));
  const names = (xs) => {
    const shown = detail ? xs : xs.slice(0, API_NAMES_SHOWN);
    const more = shown.length < xs.length ? ` _+${xs.length - shown.length} more_` : "";
    return shown.map(code).join(" ") + more;
  };
  for (const c of rows.slice(0, cap)) {
    const bits = [
      ["+", c.added],
      ["-", c.removed],
      ["~", c.changed]
    ].flatMap(([sign, xs]) => xs.length > 0 ? [`${sign}${names(xs)}`] : []);
    out.push(`- ${code(c.file)}${c.entry ? " (entry point)" : ""}: ${bits.join(" ")}`);
  }
  if (rows.length > cap)
    out.push(`- _… and ${rows.length - cap} more file(s)_`);
  if (r.api.note !== null)
    out.push("", `_${r.api.note}_`);
  return out;
}
var MOVERS_SHOWN = 5;
function complexityLines(r, detail) {
  const out = ["", "**Complexity** (cyclomatic, per function)", ""];
  const cx = r.complexity;
  if (cx.status === "skipped")
    return [...out, skippedLine(r, cx.note)];
  out.push(`Total ${cx.totalBefore} -> ${cx.totalAfter} (${signed(cx.totalAfter - cx.totalBefore)}) ` + `across changed files; ${cx.functionsChanged} function(s) changed. ` + `Analyzers: ${cx.analyzers.join(", ")}.`);
  const pool = detail ? cx.movers : cx.movers.filter((m) => !(m.anonymous && (m.before === null || m.after === null)));
  const shown = detail ? pool : pool.slice(0, MOVERS_SHOWN);
  if (shown.length === 0)
    return out;
  const rows = shown.map((m) => [
    codeCell(m.name),
    codeCell(m.path),
    String(m.before ?? "-"),
    String(m.after ?? "-"),
    signed(m.delta)
  ]);
  return [...out, "", ...table(["Function", "File", "Before", "After", "Change"], "llrrr", rows)];
}
function fileDetail(r) {
  const rows = r.fileList.map((f) => [
    f.oldPath === null ? codeCell(f.path) : `${codeCell(f.oldPath)} -> ${codeCell(f.path)} (${f.similarity ?? "?"}%)`,
    f.category,
    f.group,
    cell(f.language ?? "-"),
    String(f.added),
    String(f.removed)
  ]);
  return [
    "",
    "<details><summary>Per-file detail</summary>",
    "",
    ...table(["File", "Category", "Group", "Language", "Added", "Removed"], "llllrr", rows),
    "",
    "</details>"
  ];
}
function side(c) {
  const parts = [`+${c.added + c.changed + c.moved} −${c.removed + c.changed + c.moved}`];
  if (c.changed > 0)
    parts.push(`${c.changed} changed`);
  if (c.moved > 0)
    parts.push(`${c.moved} moved`);
  return parts.join(" · ");
}
function renderCompare(r) {
  const { a, b } = r;
  const columns = [`A: ${a.change.label}`, `B: ${b.change.label}`];
  const pair = (title, rows) => ["", ...table([title, ...columns], "lrr", rows)];
  const out = [`## ${a.change.label} vs ${b.change.label}`];
  out.push(...pair("Lines", [
    ...CONTENT_KINDS.map((k) => [
      KIND_LABEL[k],
      side(a.kindOperations[k]),
      side(b.kindOperations[k])
    ]),
    [
      bold("All files"),
      `+${a.lines.added} −${a.lines.removed}`,
      `+${b.lines.added} −${b.lines.removed}`
    ],
    ["Files", String(a.files), String(b.files)]
  ]));
  const groups = FILE_GROUPS.filter((g) => a.groups[g].files + b.groups[g].files > 0);
  out.push(...pair("File group (files)", groups.map((g) => [GROUP_LABEL[g], String(a.groups[g].files), String(b.groups[g].files)])));
  const filesIn = (rep, category) => String(rep.categories.find((c) => c.category === category)?.files ?? 0);
  const present = new Set([...a.categories, ...b.categories].map((c) => c.category));
  out.push(...pair("Change category (files)", CHANGE_CATEGORIES.filter((c) => present.has(c)).map((c) => [c, filesIn(a, c), filesIn(b, c)])));
  const cx = (rep) => rep.complexity.status === "skipped" ? "skipped" : `${signed(rep.complexity.totalAfter - rep.complexity.totalBefore)} in ${rep.complexity.functionsChanged} function(s)`;
  const api = (rep) => rep.api.status === "skipped" ? "skipped" : `${rep.api.changes.length} file(s)`;
  out.push(...pair("", [
    ["Complexity", cx(a), cx(b)],
    ["Exported API changes", api(a), api(b)]
  ]));
  out.push(...notes(a.notes, "Note (A)"), ...notes(b.notes, "Note (B)"));
  return out.join(`
`);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/describe/render.js
var PACKAGES_SECTION = {
  start: "<!-- code-stats:packages:start -->",
  end: "<!-- code-stats:packages:end -->",
  heading: "## Packages"
};
var RISK_SECTION = {
  start: "<!-- code-stats:risk:start -->",
  end: "<!-- code-stats:risk:end -->",
  heading: "## Risk"
};
var label = (s) => s.replace(/"/g, "#quot;").replace(/</g, "#lt;").replace(/>/g, "#gt;");
function renderPackageMap(map) {
  const out = [PACKAGES_SECTION.start, ""];
  if (map.nodes.length === 0) {
    out.push("_No package changed._", "", PACKAGES_SECTION.end);
    return out.join(`
`);
  }
  const id = new Map(map.nodes.map((n, i) => [n.dir, `p${i}`]));
  out.push("```mermaid", "flowchart LR");
  for (const n of map.nodes) {
    const lines = n.status === "changed" ? `<br/>+${n.added} −${n.removed}` : "<br/>depends on it";
    out.push(`  ${id.get(n.dir)}["${label(n.label)}${lines}"]:::${n.status}`);
  }
  for (const e of map.edges)
    out.push(`  ${id.get(e.from)} --> ${id.get(e.to)}`);
  out.push("  classDef changed stroke-width:2px", "  classDef affected stroke-dasharray:4 3", "```", "", ...table(["Package", "Directory", "Files", "Added", "Removed", "Logic lines"], "llrrrr", map.nodes.filter((n) => n.status === "changed").map((n) => [
    codeCell(n.label),
    codeCell(n.dir === "" ? "." : n.dir),
    ...[n.files, n.added, n.removed, n.logic].map(String)
  ])), "", "_Solid boxes changed; dashed boxes depend on a changed package. An arrow points at what a package depends on._");
  const hidden = [];
  if (map.omitted > 0)
    hidden.push(`${map.omitted} more changed package(s)`);
  if (map.omittedDependents > 0)
    hidden.push(`${map.omittedDependents} more dependent package(s)`);
  if (hidden.length > 0)
    out.push("", `_Not shown: ${hidden.join(" and ")}._`);
  out.push("", PACKAGES_SECTION.end);
  return out.join(`
`);
}
function riskSignals(r) {
  const out = [];
  const files = (paths) => `${paths.slice(0, 3).map(code).join(", ")}${paths.length > 3 ? ", …" : ""}`;
  const broken = r.api.changes.filter((c) => c.removed.length + c.changed.length > 0);
  if (broken.length > 0) {
    const entries = broken.filter((c) => c.entry).length;
    out.push(`Exported API removed or changed in ${broken.length} file(s)` + (entries > 0 ? `, ${entries} of them a package entry point` : "") + `: ${files(broken.map((c) => c.file))}`);
  }
  const added = r.api.changes.filter((c) => c.added.length > 0 && !broken.includes(c));
  if (added.length > 0)
    out.push(`New exports only, in ${added.length} file(s)`);
  for (const d of r.dependencies) {
    const parts = ["added", "removed", "bumped"].flatMap((k) => d[k].length > 0 ? [`${d[k].length} ${k}`] : []);
    out.push(`Dependencies in ${code(d.file)}: ${parts.join(", ")}`);
  }
  const deleted = r.fileList.filter((f) => f.status === "deleted").length;
  if (deleted > 0)
    out.push(`${deleted} file(s) deleted`);
  const cx = r.complexity;
  const net = cx.totalAfter - cx.totalBefore;
  const largest = cx.movers.find((m) => m.delta > 0);
  if (cx.status === "ok" && (net > 0 || largest !== undefined)) {
    out.push(`Cyclomatic complexity ${signed(net)} net across ${cx.functionsChanged} changed function(s)` + (largest === undefined ? "" : `; largest rise in ${code(largest.name)} (+${largest.delta})`));
  }
  const sourceLogic = r.fileList.filter((f) => f.group === "source").reduce((n, f) => {
    const l = f.kindOperations?.logic;
    return n + (l === undefined ? 0 : l.added + l.changed + l.removed);
  }, 0);
  if (sourceLogic > 0 && r.groups.tests.files === 0) {
    out.push(`Source logic changed (${sourceLogic} lines) with no test file changed`);
  }
  if (r.groups.instructions.files > 0) {
    out.push(`${r.groups.instructions.files} agent instruction file(s) changed, which changes what agents do`);
  }
  if (r.groups.generated.files > 0) {
    out.push(`${r.groups.generated.files} generated file(s) changed; check they were regenerated, not edited`);
  }
  return out;
}
function renderRisk(r) {
  const signals = riskSignals(r);
  const lines = signals.length === 0 ? ["_No risk signals found._"] : signals.map((s) => `- ${s}`);
  return [RISK_SECTION.start, "", ...lines, "", RISK_SECTION.end].join(`
`);
}
var prompt = (text) => `<!-- ${text} -->`;
function renderDescription(report, map) {
  return [
    "## Summary",
    "",
    prompt("What this change does, in plain language: the outcome, not the steps."),
    "",
    "## Why",
    "",
    prompt("The problem it solves, or what it unblocks."),
    "",
    "## Changes",
    "",
    prompt("The notable changes, in the order a reviewer should read them."),
    "",
    STATS_SECTION.heading,
    "",
    renderDiff(report),
    "",
    PACKAGES_SECTION.heading,
    "",
    renderPackageMap(map),
    "",
    "## Testing",
    "",
    prompt("What you ran, and what it showed."),
    "",
    RISK_SECTION.heading,
    "",
    renderRisk(report),
    "",
    prompt("Anything else a reviewer should weigh: rollout, migration, what could break."),
    ""
  ].join(`
`);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/diff/parse.js
var FILE_STATUSES = ["added", "deleted", "modified", "renamed"];
var ENTRY_KINDS = ["file", "symlink", "submodule"];
var UTF8 = new TextEncoder;
var HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;
var C_ESCAPES = {
  a: 7,
  b: 8,
  f: 12,
  n: 10,
  r: 13,
  t: 9,
  v: 11,
  "\\": 92,
  '"': 34
};
function unquoteCPath(text) {
  if (text.length < 2 || !text.startsWith('"') || !text.endsWith('"'))
    return text;
  const bytes = [];
  const inner = text.slice(1, -1);
  for (let i = 0;i < inner.length; i += 1) {
    const ch = String.fromCodePoint(inner.codePointAt(i));
    if (ch !== "\\") {
      bytes.push(...UTF8.encode(ch));
      i += ch.length - 1;
      continue;
    }
    const octal = /^[0-7]{1,3}/.exec(inner.slice(i + 1));
    if (octal !== null) {
      bytes.push(Number.parseInt(octal[0], 8));
      i += octal[0].length;
      continue;
    }
    const code = C_ESCAPES[inner[i + 1] ?? ""];
    if (code === undefined) {
      bytes.push(92);
    } else {
      bytes.push(code);
      i += 1;
    }
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}
function headerName(name) {
  if (!name.startsWith('"')) {
    const tab = name.indexOf("\t");
    if (tab >= 0)
      name = name.slice(0, tab);
  } else {
    name = name.replace(/\t$/, "");
  }
  name = unquoteCPath(name);
  if (name === "/dev/null")
    return null;
  return /^[ab]\//.test(name) ? name.slice(2) : name;
}
function gitHeaderPath(line) {
  const quoted = line.lastIndexOf(' "b/');
  if (line.endsWith('"') && quoted >= 0)
    return unquoteCPath(line.slice(quoted + 1)).slice(2);
  const rest = line.slice("diff --git ".length);
  const half = (rest.length - 1) / 2;
  if (Number.isInteger(half) && rest.startsWith("a/") && rest.slice(half, half + 3) === " b/" && rest.slice(2, half) === rest.slice(half + 3)) {
    return rest.slice(half + 3);
  }
  const i = line.lastIndexOf(" b/");
  return i < 0 ? null : line.slice(i + 3);
}
function entryOf(mode) {
  if (mode.startsWith("120000"))
    return "symlink";
  if (mode.startsWith("160000"))
    return "submodule";
  return "file";
}
function newFile(path) {
  return {
    path,
    oldPath: null,
    status: "modified",
    entry: "file",
    similarity: null,
    binary: false,
    added: [],
    removed: [],
    blocks: []
  };
}
var HEADERS = [
  ["new file mode ", (v) => ({ status: "added", entry: entryOf(v) })],
  ["deleted file mode ", (v) => ({ status: "deleted", entry: entryOf(v) })],
  ["new mode ", (v) => ({ entry: entryOf(v) })],
  ["index ", (v) => / \d{6}$/.test(v) ? { entry: entryOf(v.slice(-6)) } : {}],
  ["similarity index ", (v) => ({ similarity: Number.parseInt(v, 10) })],
  ["rename from ", (v) => ({ status: "renamed", oldPath: unquoteCPath(v) })],
  ["rename to ", (v) => ({ path: unquoteCPath(v) })],
  ["Binary files ", () => ({ binary: true })],
  ["GIT binary patch", () => ({ binary: true })],
  ["+++ ", (v, f) => ({ path: headerName(v) ?? f.path })],
  ["--- ", (v, f) => f.status === "deleted" ? { path: headerName(v) ?? f.path } : {}]
];
function parseDiff(diff) {
  const files = [];
  let file = null;
  let block = null;
  const left = { removed: 0, added: 0 };
  const next = { removed: 0, added: 0 };
  for (const raw of diff.split(`
`)) {
    if (file !== null && (left.removed > 0 || left.added > 0)) {
      if (raw.startsWith("\\"))
        continue;
      const side = raw[0] === "-" ? "removed" : raw[0] === "+" ? "added" : null;
      if (side !== null && left[side] > 0) {
        if (block === null || side === "removed" && block.added.length > 0) {
          block = { removed: [], added: [] };
          file.blocks.push(block);
        }
        const cr = raw.endsWith("\r");
        const line = {
          text: cr ? raw.slice(1, -1) : raw.slice(1),
          ...cr ? { cr: true } : {},
          at: next[side],
          block: file.blocks.length - 1
        };
        block[side].push(line);
        file[side].push(line);
        left[side] -= 1;
        next[side] += 1;
        continue;
      }
      if ((raw[0] === " " || raw === "") && left.removed > 0 && left.added > 0) {
        block = null;
        left.removed -= 1;
        left.added -= 1;
        next.removed += 1;
        next.added += 1;
        continue;
      }
      left.removed = 0;
      left.added = 0;
    }
    if (raw.startsWith("diff --git ")) {
      file = newFile(gitHeaderPath(raw) ?? "");
      block = null;
      files.push(file);
      continue;
    }
    if (file === null)
      continue;
    const header = HEADERS.find(([prefix]) => raw.startsWith(prefix));
    if (header !== undefined) {
      Object.assign(file, header[1](raw.slice(header[0].length), file));
      continue;
    }
    const m = HUNK.exec(raw);
    if (m !== null) {
      block = null;
      next.removed = Number(m[1]);
      left.removed = m[2] === undefined ? 1 : Number(m[2]);
      next.added = Number(m[3]);
      left.added = m[4] === undefined ? 1 : Number(m[4]);
    }
  }
  for (const f of files)
    if (f.entry === "file" && isSubmodulePointer(f))
      f.entry = "submodule";
  return files;
}
function isSubmodulePointer(f) {
  const lines = [...f.removed, ...f.added];
  return lines.length > 0 && lines.every((l) => /^Subproject commit [0-9a-f]{7,64}(?:-dirty)?$/.test(l.text));
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/files/read.js
import { lstatSync, readFileSync as readFileSync2, readlinkSync } from "node:fs";
import { join as join5 } from "node:path";
var DEFAULT_MAX_BYTES = 2000000;
function isBinary(buf) {
  return buf.subarray(0, 8000).includes(0);
}
function contentOf(buf) {
  return isBinary(buf) ? { kind: "binary", bytes: buf.length } : { kind: "text", text: buf.toString("utf8") };
}
function readFile(root, path, maxBytes = DEFAULT_MAX_BYTES) {
  const file = join5(root, path);
  try {
    const stat = lstatSync(file);
    if (stat.isSymbolicLink())
      return { kind: "text", text: readlinkSync(file) };
    if (!stat.isFile())
      return { kind: "missing" };
    if (stat.size > maxBytes)
      return { kind: "too-large", bytes: stat.size };
    return contentOf(readFileSync2(file));
  } catch {
    return { kind: "missing" };
  }
}
function readFiles(root, paths, maxBytes = DEFAULT_MAX_BYTES) {
  return new Map(paths.map((path) => [path, readFile(root, path, maxBytes)]));
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/git/blobs.js
var BATCH_BYTES = 16000000;
function readObjects(repo, names, maxBytes = DEFAULT_MAX_BYTES, batchBytes = BATCH_BYTES) {
  return new Map(streamObjects(repo, names, maxBytes, batchBytes));
}
function* streamObjects(repo, names, maxBytes = DEFAULT_MAX_BYTES, batchBytes = BATCH_BYTES) {
  const lastAsked = new Map;
  for (const [i, name] of names.entries())
    lastAsked.set(name, i);
  const held = new Map;
  const sized = [];
  const askable = [...lastAsked.keys()].filter((n) => {
    if (n.includes(`
`))
      held.set(n, { kind: "missing" });
    return !n.includes(`
`);
  });
  if (askable.length > 0) {
    const check = runCatFile(repo, ["--batch-check=%(objectname) %(objecttype) %(objectsize)"], askable);
    const rows = check.toString("utf8").split(`
`);
    for (const [i, name] of askable.entries()) {
      const [sha, type, size] = (rows[i] ?? "").split(" ");
      if (sha === undefined || type !== "blob" || size === undefined) {
        held.set(name, { kind: "missing" });
        continue;
      }
      const bytes = Number(size);
      if (bytes > maxBytes)
        held.set(name, { kind: "too-large", bytes });
      else
        sized.push({ name, sha, bytes });
    }
  }
  const pending = batches(sized, batchBytes);
  for (const [i, name] of names.entries()) {
    if (!held.has(name)) {
      const next = pending.next();
      if (next.done === true)
        throw new CodeStatsError(`git cat-file did not read ${name}`);
      readBatch(repo, next.value, held);
    }
    yield [name, held.get(name) ?? { kind: "missing" }];
    if (lastAsked.get(name) === i)
      held.delete(name);
  }
}
function readBatch(repo, batch, into) {
  const buf = runCatFile(repo, ["--batch"], batch.map((s) => s.sha));
  let at = 0;
  for (const s of batch) {
    const header = buf.indexOf(10, at);
    if (header < 0)
      throw new CodeStatsError("git cat-file --batch ended early");
    at = header + 1;
    into.set(s.name, contentOf(buf.subarray(at, at + s.bytes)));
    at += s.bytes + 1;
  }
}
function readAt(repo, rev, paths, maxBytes) {
  const contents = readObjects(repo, paths.map((p) => `${rev}:${p}`), maxBytes);
  return new Map(paths.map((p) => [p, contents.get(`${rev}:${p}`) ?? { kind: "missing" }]));
}
function* batches(items, limit) {
  let batch = [];
  let bytes = 0;
  for (const item of items) {
    if (batch.length > 0 && bytes + item.bytes > limit) {
      yield batch;
      batch = [];
      bytes = 0;
    }
    batch.push(item);
    bytes += item.bytes + 100;
  }
  if (batch.length > 0)
    yield batch;
}
function runCatFile(repo, flags, names) {
  const r = repo.gitBytes.run(["cat-file", ...flags], {
    cwd: repo.root,
    input: `${names.join(`
`)}
`
  });
  if (runFailed(r))
    throw commandError("git cat-file failed", r);
  return r.stdout;
}
// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/failure.js
var INSTALL_HINT = "Install it from https://cli.github.com, then run `gh auth login`.";
var RATE_LIMITED = /API rate limit exceeded|secondary rate limit|rate limit exceeded|HTTP 429/i;
var NOT_AUTHENTICATED = /gh auth login|HTTP 401|HTTP 403|Bad credentials|authentication required|not logged in/i;
var NETWORK = /error connecting to|Could not resolve host|no such host|dial tcp|i\/o timeout|network is unreachable|connection refused/i;
var NOT_FOUND = /Could not resolve to an? [A-Za-z]+|HTTP 404|no pull requests found for branch|\(HTTP 404\)|Not Found/;
var ABSENT = {
  pr: /Could not resolve to a PullRequest|no pull requests found for branch/,
  issue: /Could not resolve to an Issue/,
  repo: /Could not resolve to a Repository/
};
function isAbsent(thing, text) {
  return ABSENT[thing].test(text);
}
function classifyGhFailure(failed) {
  const base = classifyFailed(failed, { binary: "gh", installHint: INSTALL_HINT });
  if (base.kind !== "exit")
    return base;
  const text = `${failed.result.stderr}
${failed.result.stdout}`;
  if (RATE_LIMITED.test(text)) {
    return {
      ...base,
      kind: "rate-limited",
      message: "GitHub's API rate limit was reached.",
      hint: "Wait a few minutes and try again."
    };
  }
  if (NOT_AUTHENTICATED.test(text)) {
    return {
      ...base,
      kind: "not-authenticated",
      message: "gh is not signed in to GitHub.",
      hint: "Run `gh auth login`."
    };
  }
  if (NETWORK.test(text)) {
    return {
      ...base,
      kind: "network",
      message: "GitHub could not be reached.",
      hint: "Check your network connection."
    };
  }
  if (NOT_FOUND.test(text)) {
    return {
      ...base,
      kind: "not-found",
      message: "GitHub has no such pull request, issue or repository, or you cannot see it.",
      hint: "Check the number or name, and that your account can see the repository."
    };
  }
  return base;
}
function unreadableFailure(argv, stdout, binary) {
  return {
    kind: "unreadable",
    message: "gh answered, but its output could not be read completely.",
    ...stdout.trim() === "" ? {} : { detail: stdout.trim().slice(0, 2000) },
    binary: binary ?? "gh",
    argv: [...argv],
    exitCode: 0
  };
}

// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/doors.js
function settle2(verb, result, binary) {
  if (verb.probe === true)
    return verb.parse(result);
  const failed = verb.checked ? result.outputIncomplete === true : runFailed(result, (r) => verb.absent?.(r) === true);
  if (failed)
    throw ghFailureError(new CommandFailed(verb.argv, result, binary));
  if (verb.checked || result.exitCode !== 0)
    return verb.parse(result);
  const value = verb.parse(result);
  if (value === null) {
    throw new FailureError(unreadableFailure(verb.argv, result.stdout, binary));
  }
  return value;
}
function ghFailureError(error) {
  return isCommandFailed(error) ? new FailureError(classifyGhFailure(error)) : error;
}
function runCheckedGh(runner, argv, opts) {
  try {
    return whole(runner.run(argv, opts), argv, runner.binary);
  } catch (error) {
    throw ghFailureError(error);
  }
}
function whole(result, argv, binary) {
  if (runFailed(result))
    throw new CommandFailed(argv, result, binary);
  return result;
}
var SOFT_METHODS = [
  "prList",
  "prView",
  "prFind",
  "openPrFor",
  "prViewSettled",
  "prBody",
  "graphql",
  "labelList",
  "issueList",
  "issueView",
  "repoList",
  "repoView",
  "searchPrs",
  "prReviewThreads",
  "prActivity"
];
function isGhFailure(error) {
  return typeof error === "object" && error !== null && isFailure(error.failure);
}
function failureOf4(error) {
  const thrown = error;
  return isCommandFailed(thrown) ? classifyGhFailure(thrown) : error.failure;
}
function recognize(error) {
  return isGhFailure(error) ? failureOf4(error) : null;
}
function triedSync(client) {
  return tryMethods(client, recognize);
}
function checkSoft(name) {
  if (!SOFT_METHODS.includes(name)) {
    throw new TypeError(`gh.soft.${name} has no soft form; call it through gh.try (or the plain method) instead`);
  }
}
function softSync(client) {
  return methodFacade(client, (call, name) => {
    checkSoft(name);
    try {
      return call();
    } catch (error) {
      if (isGhFailure(error))
        return null;
      throw error;
    }
  });
}
// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/parse.js
function isRecord(x) {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}
function str(x, fallback = "") {
  return typeof x === "string" ? x : fallback;
}
function strOrNull(x) {
  return typeof x === "string" && x !== "" ? x : null;
}
function bool(x) {
  return x === true;
}
function idOrNull(x) {
  if (typeof x === "string" && x !== "")
    return x;
  if (typeof x === "number" && Number.isFinite(x))
    return String(x);
  return null;
}
function list(x) {
  return Array.isArray(x) ? x : [];
}
function normalizeAuthorLogin(login) {
  if (login.endsWith("[bot]"))
    return login.slice(0, -"[bot]".length);
  if (login.startsWith("app/"))
    return login.slice("app/".length);
  return login;
}
function parseActor(x) {
  if (!isRecord(x))
    return null;
  const raw = str(x["login"]);
  const login = normalizeAuthorLogin(raw);
  if (login === "")
    return null;
  return {
    login,
    isBot: bool(x["is_bot"]) || login !== raw
  };
}
var FAILED_CONCLUSIONS = new Set(["FAILURE", "TIMED_OUT", "CANCELLED", "STARTUP_FAILURE"]);
var FAILED_STATES = new Set(["FAILURE", "ERROR"]);
function parseCheckRun(x) {
  if (!isRecord(x))
    return null;
  const context = strOrNull(x["context"]);
  if (context !== null) {
    const state = str(x["state"]).toUpperCase();
    return {
      name: context,
      status: null,
      conclusion: null,
      verdict: FAILED_STATES.has(state) ? "failure" : state === "SUCCESS" ? "success" : "pending",
      url: strOrNull(x["targetUrl"])
    };
  }
  const name = strOrNull(x["name"]);
  if (name === null)
    return null;
  const status = str(x["status"]).toUpperCase();
  const conclusion = strOrNull(x["conclusion"]);
  const url = strOrNull(x["detailsUrl"]) ?? strOrNull(x["targetUrl"]);
  if (status !== "" && status !== "COMPLETED") {
    return { name, status, conclusion, verdict: "pending", url };
  }
  const verdict = conclusion === null ? "pending" : FAILED_CONCLUSIONS.has(conclusion) ? "failure" : conclusion === "SUCCESS" ? "success" : "neutral";
  return { name, status: status === "" ? null : status, conclusion, verdict, url };
}
function parseLabels(x) {
  const out = [];
  for (const item of list(x)) {
    if (!isRecord(item))
      continue;
    const name = strOrNull(item["name"]);
    if (name === null)
      continue;
    out.push({ name, color: str(item["color"]), description: str(item["description"]) });
  }
  return out;
}
function parseComments(x) {
  const out = [];
  for (const item of list(x)) {
    if (!isRecord(item))
      continue;
    out.push({
      id: idOrNull(item["id"]),
      author: parseActor(item["author"] ?? item["user"]),
      body: str(item["body"]),
      createdAt: strOrNull(item["createdAt"] ?? item["created_at"])
    });
  }
  return out;
}
function parseReviews(x) {
  const out = [];
  for (const item of list(x)) {
    if (!isRecord(item))
      continue;
    out.push({
      id: idOrNull(item["id"]),
      author: parseActor(item["author"] ?? item["user"]),
      body: str(item["body"]),
      state: str(item["state"]),
      submittedAt: strOrNull(item["submittedAt"] ?? item["submitted_at"])
    });
  }
  return out;
}
function parseMergeable(x) {
  const v = str(x).toUpperCase();
  return v === "MERGEABLE" || v === "CONFLICTING" ? v : "UNKNOWN";
}
function parseReviewDecision(x) {
  const v = strOrNull(x);
  return v === "APPROVED" || v === "CHANGES_REQUESTED" || v === "REVIEW_REQUIRED" ? v : null;
}
function ownerLogin(raw) {
  return isRecord(raw) && typeof raw["login"] === "string" ? raw["login"] : null;
}
function parsePullRequest(raw) {
  if (!isRecord(raw))
    return null;
  const number = raw["number"];
  if (typeof number !== "number" || !Number.isInteger(number))
    return null;
  const checks = [];
  for (const node of list(raw["statusCheckRollup"])) {
    const c = parseCheckRun(node);
    if (c !== null)
      checks.push(c);
  }
  return {
    number,
    state: str(raw["state"]).toUpperCase(),
    title: str(raw["title"]),
    body: str(raw["body"]),
    url: str(raw["url"]),
    isDraft: bool(raw["isDraft"]),
    baseRefName: str(raw["baseRefName"]),
    headRefName: str(raw["headRefName"]),
    headRefOid: strOrNull(raw["headRefOid"]),
    baseRefOid: strOrNull(raw["baseRefOid"]),
    isCrossRepository: bool(raw["isCrossRepository"]),
    headRepositoryOwner: ownerLogin(raw["headRepositoryOwner"]),
    mergeable: parseMergeable(raw["mergeable"]),
    mergeStateStatus: str(raw["mergeStateStatus"], "UNKNOWN").toUpperCase(),
    reviewDecision: parseReviewDecision(raw["reviewDecision"]),
    author: parseActor(raw["author"] ?? raw["user"]),
    labels: parseLabels(raw["labels"]),
    checks,
    comments: parseComments(raw["comments"]),
    reviews: parseReviews(raw["reviews"]),
    mergedAt: strOrNull(raw["mergedAt"] ?? raw["merged_at"]),
    createdAt: strOrNull(raw["createdAt"] ?? raw["created_at"]),
    updatedAt: strOrNull(raw["updatedAt"] ?? raw["updated_at"])
  };
}
function parseRepository(raw) {
  if (!isRecord(raw))
    return null;
  const nameWithOwner = str(raw["nameWithOwner"]);
  const slash = nameWithOwner.indexOf("/");
  if (slash <= 0 || slash === nameWithOwner.length - 1)
    return null;
  const branch = raw["defaultBranchRef"];
  return {
    nameWithOwner,
    owner: nameWithOwner.slice(0, slash),
    name: nameWithOwner.slice(slash + 1),
    description: str(raw["description"]),
    defaultBranch: isRecord(branch) ? strOrNull(branch["name"]) : null,
    visibility: strOrNull(raw["visibility"]),
    isArchived: bool(raw["isArchived"]),
    url: str(raw["url"])
  };
}
function parsePrSearchHit(raw) {
  if (!isRecord(raw))
    return null;
  const number = raw["number"];
  if (typeof number !== "number")
    return null;
  const repo = raw["repository"];
  const slug = isRecord(repo) ? str(repo["nameWithOwner"]) : "";
  const slash = slug.indexOf("/");
  return {
    number,
    title: str(raw["title"]),
    state: str(raw["state"]).toUpperCase(),
    url: str(raw["url"]),
    isDraft: bool(raw["isDraft"]),
    repository: slash > 0 && slash < slug.length - 1 ? { owner: slug.slice(0, slash), repo: slug.slice(slash + 1) } : null,
    author: parseActor(raw["author"]),
    labels: parseLabels(raw["labels"]),
    createdAt: strOrNull(raw["createdAt"]),
    updatedAt: strOrNull(raw["updatedAt"]),
    closedAt: searchTime(raw["closedAt"])
  };
}
function graphqlActor(x) {
  const actor = parseActor(x);
  if (actor === null || !isRecord(x) || x["__typename"] !== "Bot")
    return actor;
  return { ...actor, isBot: true };
}
function intOrNull(x) {
  return typeof x === "number" && Number.isInteger(x) ? x : null;
}
function oidOf(x) {
  return isRecord(x) ? strOrNull(x["oid"]) : null;
}
var PLAIN_EVENTS = {
  ClosedEvent: "closed",
  ReopenedEvent: "reopened",
  ReadyForReviewEvent: "ready-for-review",
  ConvertToDraftEvent: "converted-to-draft"
};
var READ_TYPES = new Set([
  "IssueComment",
  "PullRequestReview",
  "PullRequestCommit",
  ...Object.keys(PLAIN_EVENTS),
  "MergedEvent",
  "HeadRefForcePushedEvent",
  "BaseRefChangedEvent"
]);
function textOf(node) {
  return {
    body: str(node["body"]),
    editedAt: strOrNull(node["lastEditedAt"]),
    url: str(node["url"]),
    restId: idOrNull(node["fullDatabaseId"])
  };
}
function connectionOf(x) {
  if (!isRecord(x) || !Array.isArray(x["nodes"]))
    return null;
  const total = x["totalCount"];
  return { nodes: x["nodes"], truncated: typeof total === "number" && total > x["nodes"].length };
}
function reviewOf(node, id, actor) {
  return {
    kind: "review",
    id,
    at: strOrNull(node["submittedAt"]),
    actor,
    state: str(node["state"]),
    ...textOf(node)
  };
}
function reviewActivity(node, id, actor) {
  const comments = connectionOf(node["comments"]);
  if (comments === null)
    return null;
  const items = [reviewOf(node, id, actor)];
  for (const c of comments.nodes) {
    const comment = reviewCommentOf(c, id);
    if (comment === null)
      return null;
    items.push(comment);
  }
  return { items, truncated: comments.truncated };
}
function reviewCommentOf(c, reviewId) {
  if (!isRecord(c))
    return null;
  const id = strOrNull(c["id"]);
  if (id === null)
    return null;
  const replyTo = c["replyTo"];
  return {
    kind: "review-comment",
    id,
    at: strOrNull(c["createdAt"]),
    actor: graphqlActor(c["author"]),
    ...textOf(c),
    reviewId,
    path: str(c["path"]),
    line: intOrNull(c["line"]),
    originalLine: intOrNull(c["originalLine"]),
    outdated: bool(c["outdated"]),
    replyToId: isRecord(replyTo) ? strOrNull(replyTo["id"]) : null,
    replyToRestId: isRecord(replyTo) ? idOrNull(replyTo["fullDatabaseId"]) : null
  };
}
function activityOf(node) {
  if (!isRecord(node))
    return null;
  const type = node["__typename"];
  if (typeof type === "string" && !READ_TYPES.has(type))
    return { items: [], truncated: false };
  const id = strOrNull(node["id"]);
  if (id === null)
    return null;
  const actor = graphqlActor(node["author"] ?? node["actor"]);
  const one = (item) => ({ items: [item], truncated: false });
  if (type === "IssueComment") {
    return one({ kind: "comment", id, at: strOrNull(node["createdAt"]), actor, ...textOf(node) });
  }
  if (type === "PullRequestReview")
    return reviewActivity(node, id, actor);
  if (type === "PullRequestCommit") {
    const commit = node["commit"];
    const sha = oidOf(commit);
    if (!isRecord(commit) || sha === null)
      return null;
    const author = commit["author"];
    return one({
      kind: "commit",
      id,
      at: strOrNull(commit["committedDate"]),
      actor: isRecord(author) ? graphqlActor(author["user"]) : null,
      sha,
      headline: str(commit["messageHeadline"])
    });
  }
  const at = strOrNull(node["createdAt"]);
  const plain = typeof type === "string" ? PLAIN_EVENTS[type] : undefined;
  if (plain !== undefined)
    return one({ kind: plain, id, at, actor });
  if (type === "MergedEvent") {
    return one({ kind: "merged", id, at, actor, sha: oidOf(node["mergeCommit"]) });
  }
  if (type === "HeadRefForcePushedEvent") {
    return one({
      kind: "head-force-pushed",
      id,
      at,
      actor,
      beforeSha: oidOf(node["beforeCommit"]),
      afterSha: oidOf(node["afterCommit"])
    });
  }
  if (type === "BaseRefChangedEvent") {
    return one({
      kind: "base-changed",
      id,
      at,
      actor,
      from: str(node["previousRefName"]),
      to: str(node["currentRefName"])
    });
  }
  return { items: [], truncated: false };
}
function threadReplies(pr, seen, since) {
  const threads = connectionOf(pr["reviewThreads"]);
  if (threads === null)
    return null;
  const groups = [];
  let truncated = threads.truncated;
  for (const thread of threads.nodes) {
    const comments = connectionOf(isRecord(thread) ? thread["comments"] : null);
    if (comments === null)
      return null;
    truncated ||= comments.truncated;
    for (const c of comments.nodes) {
      const review = isRecord(c) ? c["pullRequestReview"] : null;
      const reviewId = isRecord(review) ? strOrNull(review["id"]) : null;
      const comment = reviewId === null ? null : reviewCommentOf(c, reviewId);
      if (comment === null || !isRecord(review) || reviewId === null)
        return null;
      if (seen.has(comment.id))
        continue;
      const at = comment.at === null ? Number.NaN : Date.parse(comment.at);
      if (since !== null && !(at >= since))
        continue;
      const group = [];
      if (!seen.has(reviewId))
        group.push(reviewOf(review, reviewId, graphqlActor(review["author"])));
      group.push(comment);
      for (const item of group)
        seen.add(item.id);
      groups.push(group);
    }
  }
  return { groups, truncated };
}
function placeByTime(rows, groups) {
  const out = [...rows];
  for (const group of groups) {
    const at = group.at(-1)?.at;
    const time = at === null || at === undefined ? Number.NaN : Date.parse(at);
    const index = out.findIndex((r) => r.kind !== "review-comment" && r.at !== null && Date.parse(r.at) > time);
    out.splice(index === -1 ? out.length : index, 0, ...group);
  }
  return out;
}
function parsePrActivity(pages, since = null) {
  const rows = [];
  let truncated = false;
  let first = null;
  for (const page of pages) {
    const repository = isRecord(page) ? page["repository"] : null;
    const pr = isRecord(repository) ? repository["pullRequest"] : null;
    const timeline = isRecord(pr) ? pr["timelineItems"] : null;
    const nodes = isRecord(timeline) ? timeline["nodes"] : null;
    if (!isRecord(pr) || !Array.isArray(nodes))
      return null;
    first ??= pr;
    for (const node of nodes) {
      const read = activityOf(node);
      if (read === null)
        return null;
      rows.push(...read.items);
      truncated ||= read.truncated;
    }
  }
  if (first === null)
    return { rows, truncated };
  const replies = threadReplies(first, new Set(rows.map((r) => r.id)), since);
  if (replies === null)
    return null;
  return { rows: placeByTime(rows, replies.groups), truncated: truncated || replies.truncated };
}
function searchTime(x) {
  const s = strOrNull(x);
  return s === null || s.startsWith("0001-01-01") ? null : s;
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/sync.js
import { basename as basename2, dirname as dirname2, resolve as resolve4 } from "node:path";

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/cat-file.js
var DEFAULT_CHUNK_BYTES = 64 * 1024 * 1024;
var CHECK_NAMES = 1e4;
var OBJECT_OVERHEAD = 160;
var BINARY_WINDOW = 8000;
function checkNames(names) {
  const unique = new Set;
  for (const name of names) {
    if (typeof name !== "string" || name === "" || /[\n\0]|\r$/.test(name)) {
      throw new TypeError(`typed-git: catFileBatch: a name must be a non-empty string with no newline, NUL or trailing CR (got ${JSON.stringify(name)})`);
    }
    unique.add(name);
  }
  return [...unique];
}
function limit(option, value, fallback, zeroOk) {
  const n = value ?? fallback;
  if (typeof n !== "number" || Number.isNaN(n) || n < 0 || !zeroOk && n === 0) {
    throw new TypeError(`typed-git: catFileBatch: ${option} must be a ${zeroOk ? "non-negative" : "positive"} number (got ${JSON.stringify(n)})`);
  }
  return n;
}
function parseCheck(stdout, names, out) {
  const lines = stdout.toString("utf8").split(`
`);
  lines.pop();
  if (lines.length !== names.length) {
    throw new Error(`typed-git: catFileBatch: git answered ${lines.length} lines for ${names.length} names`);
  }
  const found = [];
  lines.forEach((line, i) => {
    const name = names[i];
    if (line.endsWith(" missing") || line.endsWith(" ambiguous")) {
      out.set(name, { kind: "missing" });
      return;
    }
    const m = /^([0-9a-f]+) (\S+) (\d+)$/.exec(line);
    if (m === null) {
      throw new Error(`typed-git: catFileBatch: cannot read git's answer for ${name}: ${line}`);
    }
    found.push({ name, sha: m[1], type: m[2], size: Number(m[3]) });
  });
  return found;
}
function parseContent(stdout, blobs) {
  const out = new Map;
  let at = 0;
  for (const b of blobs) {
    const eol = stdout.indexOf(10, at);
    if (eol < 0)
      throw new Error(`typed-git: catFileBatch: git's output for ${b.name} is cut short`);
    const header = stdout.toString("utf8", at, eol);
    if (header !== `${b.sha} blob ${b.size}`) {
      throw new Error(`typed-git: catFileBatch: unexpected header for ${b.name} (expected "${b.sha} blob ${b.size}", got "${header}")`);
    }
    const start = eol + 1;
    const end = start + b.size;
    if (end >= stdout.length) {
      throw new Error(`typed-git: catFileBatch: git's output for ${b.name} is cut short`);
    }
    const bytes = stdout.subarray(start, end);
    const binary = bytes.subarray(0, BINARY_WINDOW).includes(0);
    out.set(b.name, { kind: binary ? "binary" : "text", sha: b.sha, size: b.size, bytes });
    at = end + 1;
  }
  return out;
}
function inOrder(names, entries) {
  const out = new Map;
  for (const name of names)
    out.set(name, entries.get(name));
  return out;
}
function* planCatFileBatch(names, opts = {}) {
  const unique = checkNames(names);
  const maxBytes = limit("maxBytes", opts.maxBytes, Infinity, true);
  const chunkBytes = limit("chunkBytes", opts.chunkBytes, DEFAULT_CHUNK_BYTES, false);
  const settled = new Map;
  const wanted = [];
  for (let i = 0;i < unique.length; i += CHECK_NAMES) {
    const part = unique.slice(i, i + CHECK_NAMES);
    const stdout = yield {
      type: "run",
      argv: ["cat-file", "--batch-check"],
      input: part.join(`
`) + `
`,
      maxOutputBytes: undefined
    };
    for (const f of parseCheck(stdout, part, settled)) {
      if (f.type !== "blob") {
        settled.set(f.name, { kind: "not-blob", type: f.type, sha: f.sha, size: f.size });
      } else if (f.size > maxBytes) {
        settled.set(f.name, { kind: "too-large", sha: f.sha, size: f.size });
      } else {
        wanted.push(f);
      }
    }
  }
  let group = [];
  let groupBytes = 0;
  const groups = [];
  for (const f of wanted) {
    if (group.length > 0 && groupBytes + f.size > chunkBytes) {
      groups.push(group);
      group = [];
      groupBytes = 0;
    }
    group.push(f);
    groupBytes += f.size;
  }
  if (group.length > 0)
    groups.push(group);
  if (groups.length === 0) {
    yield { type: "chunk", entries: settled };
    return;
  }
  let first = true;
  for (const g of groups) {
    const stdout = yield {
      type: "run",
      argv: ["cat-file", "--batch"],
      input: g.map((f) => f.sha).join(`
`) + `
`,
      maxOutputBytes: g.reduce((sum, f) => sum + f.size + OBJECT_OVERHEAD, 0)
    };
    const entries = parseContent(stdout, g);
    if (first)
      for (const [name, entry] of settled)
        entries.set(name, entry);
    first = false;
    yield { type: "chunk", entries };
  }
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/failure.js
var INSTALL_HINT2 = "Install git from https://git-scm.com.";
function classifyGitFailure(failed) {
  const base = classifyFailed(failed, { binary: "git", installHint: INSTALL_HINT2 });
  if (base.kind !== "exit")
    return base;
  const text = `${failed.result.stderr}
${failed.result.stdout}`;
  const remote = /No such remote:? '([^']+)'/.exec(text)?.[1];
  const notARemote = /fatal: '([^']+)' does not appear to be a git repository/.exec(text)?.[1];
  if (/not a git repository/i.test(text)) {
    return {
      ...base,
      kind: "not-a-repo",
      message: "This is not a git repository.",
      hint: "Run it inside a git repository, or create one with `git init`."
    };
  }
  if (/No such remote/.test(text)) {
    return {
      ...base,
      kind: "no-remote",
      message: remote === undefined ? "That remote does not exist." : `The remote '${remote}' does not exist.`,
      hint: "List the remotes with `git remote -v`."
    };
  }
  const status = /unable to access[^\n]*returned error: (\d{3})/.exec(text)?.[1];
  if (/Authentication failed|Permission denied \(publickey\)|could not read (Username|Password)/i.test(text) || status === "401" || status === "403") {
    return {
      ...base,
      kind: "not-authenticated",
      message: "The remote refused the credentials.",
      hint: "Check that you are signed in to the host, or that your SSH key is added."
    };
  }
  if (status === "404") {
    return {
      ...base,
      kind: "not-found",
      message: "The remote repository was not found, or you cannot see it.",
      hint: "Check the remote URL, and that your account can see the repository."
    };
  }
  if (/unable to access[^\n]*SSL certificate problem|SSL certificate problem/i.test(text)) {
    return {
      ...base,
      kind: "tls",
      message: "The remote's TLS certificate could not be verified.",
      hint: "Check the system clock and CA certificates, or the remote's certificate."
    };
  }
  if (notARemote !== undefined) {
    return {
      ...base,
      kind: "no-remote",
      message: `The remote '${notARemote}' does not exist or is not a git repository.`,
      hint: "List the remotes with `git remote -v`."
    };
  }
  if (/Could not read from remote repository|Could not resolve host|unable to access/.test(text)) {
    return {
      ...base,
      kind: "remote-unreachable",
      message: "The remote could not be reached.",
      hint: "Check your network connection and the remote URL."
    };
  }
  return base;
}
function gitVerb(argv) {
  for (let i = 0;i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-c" || arg === "-C")
      i++;
    else if (!arg.startsWith("-"))
      return arg;
  }
  return;
}
function describeGitFailure(failure) {
  const verb = gitVerb(failure.argv);
  const line = describe(failure);
  return verb === undefined ? `git: ${line}` : `git ${verb}: ${line}`;
}
function gitFailureError(error) {
  if (!isCommandFailed(error))
    return error;
  const failure = classifyGitFailure(error);
  const thrown = new FailureError(failure);
  thrown.message = describeGitFailure(failure);
  return thrown;
}
function thrownGitFailure(error) {
  if (isCommandFailed(error))
    return classifyGitFailure(error);
  if (typeof error === "object" && error !== null) {
    const carried = error.failure;
    if (isFailure(carried))
      return carried;
  }
  return null;
}

class UnsupportedRequest extends Error {
  kind;
  constructor(kind, backend) {
    super(`${backend} cannot perform '${kind}'`);
    this.name = "UnsupportedRequest";
    this.kind = kind;
  }
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/git-version.js
import { tmpdir as tmpdir3 } from "node:os";

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/verbs.js
import { normalize } from "node:path";
function gate(verb, result, argv) {
  try {
    if (runFailed(result, (r) => verb.absent.includes(r.exitCode))) {
      throw new CommandFailed(argv ?? verb.argv, result);
    }
    return verb.parse(result, argv ?? verb.argv);
  } catch (error) {
    throw gitFailureError(error);
  }
}
function gateBytes(result, argv) {
  try {
    if (runFailed(result))
      throw new CommandFailed(argv, result);
    return result;
  } catch (error) {
    throw gitFailureError(error);
  }
}
function bytesRunnerFor(opts, spawnDefault) {
  return opts.bytesRunner ?? (opts.runner === undefined ? spawnDefault() : undefined);
}
function mergeEnv(base, call) {
  if (base === undefined)
    return call;
  if (call === undefined)
    return base;
  return { ...base, ...call };
}
function splitTrailingOptions(args) {
  const last = args[args.length - 1];
  if (last !== undefined && typeof last !== "string") {
    return [args.slice(0, -1), last];
  }
  return [args, {}];
}
function repoPrefix(gitDir, workTree) {
  const prefix = [];
  if (gitDir !== undefined)
    prefix.push(`--git-dir=${gitDir}`);
  if (workTree !== undefined)
    prefix.push(`--work-tree=${workTree}`);
  return prefix;
}
function trimmedOrNull(r) {
  if (r.exitCode !== 0)
    return null;
  const out = r.stdout.trim();
  return out === "" ? null : out;
}
function nativePath(path) {
  return process.platform === "win32" ? normalize(path) : path;
}
function pathOrNull(r) {
  const out = trimmedOrNull(r);
  return out === null ? null : nativePath(out);
}
function splitLines2(out) {
  return out.split(`
`).filter((l) => l.trim() !== "");
}
function lines(r) {
  if (r.exitCode !== 0)
    return [];
  return splitLines2(r.stdout);
}
function trimmedLines(r) {
  return lines(r).map((l) => l.trim());
}
function nulFields(r) {
  return r.stdout.split("\x00").filter((f) => f !== "");
}
function nameStatusEntries(r) {
  const fields = nulFields(r);
  const out = [];
  for (let i = 0;i < fields.length; ) {
    const status = fields[i];
    const renamed = status.startsWith("R") || status.startsWith("C");
    const path = fields[i + (renamed ? 2 : 1)];
    if (path === undefined)
      break;
    out.push(renamed ? { status, path, from: fields[i + 1] } : { status, path });
    i += renamed ? 3 : 2;
  }
  return out;
}
function nothing() {}
var NONE2 = [];
function positional(verb, param, value) {
  const message = (v) => `typed-git: ${verb}: ${param} must not start with "-" (got ${JSON.stringify(v)})`;
  return notAnOption(value, (v) => new TypeError(message(v)));
}
function configKey(verb, key) {
  positional(verb, "key", key);
  if (!key.includes(".") || key.startsWith(".") || key.endsWith(".")) {
    throw new TypeError(`typed-git: ${verb}: key must be <section>.<name> (got ${JSON.stringify(key)})`);
  }
  return key;
}
function depthArg(verb, depth) {
  if (!Number.isSafeInteger(depth) || depth < 1) {
    throw new TypeError(`typed-git: ${verb}: depth must be a positive integer (got ${shown(depth)})`);
  }
  return `--depth=${depth}`;
}
function optionalPositional(verb, param, value) {
  return value === undefined ? undefined : positional(verb, param, value);
}
function pushRevAndPaths(argv, rev, paths) {
  if (rev !== undefined)
    argv.push(rev);
  if (rev !== undefined || paths !== undefined && paths.length > 0)
    argv.push("--");
  argv.push(...paths ?? []);
}
var PLAIN_PATCH = [
  "--no-color",
  "--no-ext-diff",
  "--no-textconv",
  "--src-prefix=a/",
  "--dst-prefix=b/",
  "--no-relative",
  "--submodule=short",
  "--inter-hunk-context=0"
];
var PLAIN_PATCH_ENV = Object.freeze({
  GIT_DIFF_OPTS: undefined
});
var DEFAULT_CONTEXT = 3;
function unifiedArg(verb, context) {
  const n = context ?? DEFAULT_CONTEXT;
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new TypeError(`typed-git: ${verb}: context must be a non-negative integer (got ${shown(n)})`);
  }
  return `--unified=${n}`;
}
function shown(value) {
  return typeof value === "number" ? String(value) : JSON.stringify(value);
}
var C_LOCALE = Object.freeze({ LC_ALL: "C" });
function showAtRev(rev, relPath) {
  return {
    argv: ["show", `${positional("showAtRev", "rev", rev)}:${relPath}`],
    absent: [128],
    parse: (r) => r.exitCode === 0 ? r.stdout : null
  };
}
function showAtRevChecked(rev, relPath) {
  return {
    argv: ["show", `${positional("showAtRevChecked", "rev", rev)}:${relPath}`],
    absent: NONE2,
    parse: (r) => r.stdout
  };
}
function revParse(...args) {
  return { argv: ["rev-parse", ...args], absent: [1], parse: trimmedOrNull };
}
function resolveRef(ref) {
  return {
    argv: ["rev-parse", "--verify", "--quiet", positional("resolveRef", "ref", ref)],
    absent: [1],
    parse: trimmedOrNull
  };
}
function headRef() {
  return {
    argv: ["rev-parse", "--abbrev-ref", "HEAD"],
    absent: NONE2,
    parse: trimmedOrNull
  };
}
function topLevel() {
  return { argv: ["rev-parse", "--show-toplevel"], absent: [128], parse: pathOrNull };
}
function gitCommonDir() {
  return {
    argv: ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    absent: [128],
    parse: pathOrNull
  };
}
function gitDir() {
  return { argv: ["rev-parse", "--absolute-git-dir"], absent: [128], parse: pathOrNull };
}
function symbolicRef(ref) {
  return {
    argv: ["symbolic-ref", positional("symbolicRef", "ref", ref)],
    absent: [128],
    parse: trimmedOrNull
  };
}
function currentBranch() {
  return { argv: ["branch", "--show-current"], absent: NONE2, parse: trimmedOrNull };
}
function statusPorcelain(opts = {}) {
  const argv = ["status", "--porcelain", "--untracked-files=normal"];
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return {
    argv,
    absent: NONE2,
    parse: (r) => lines(r).map((l) => l.replace(/\r$/, ""))
  };
}
function statusEntries(opts = {}) {
  const argv = ["status", "--porcelain", "-z", "--untracked-files=all"];
  if (opts.ignored === true)
    argv.push("--ignored");
  return {
    argv,
    absent: NONE2,
    parse(r) {
      const fields = nulFields(r);
      const out = [];
      for (let i = 0;i < fields.length; i++) {
        const f = fields[i];
        if (f.length < 4)
          continue;
        const x = f[0];
        const y = f[1];
        out.push({ x, y, path: f.slice(3) });
        if (x === "R" || x === "C" || y === "R" || y === "C")
          i++;
      }
      return out;
    }
  };
}
function branches(pattern) {
  const argv = ["branch", "--list", "--format=%(refname:lstrip=2)"];
  if (pattern !== undefined)
    argv.push(positional("branches", "pattern", pattern));
  return { argv, absent: NONE2, parse: trimmedLines };
}
function worktrees() {
  return {
    argv: ["worktree", "list", "--porcelain", "-z"],
    absent: NONE2,
    parse: (r) => worktreeRecords(r.stdout.split("\x00")),
    needs: "worktree list -z",
    fallback: {
      argv: ["worktree", "list", "--porcelain"],
      absent: NONE2,
      parse: (r) => worktreeRecords(r.stdout.split(`
`))
    }
  };
}
function worktreeRecords(lines) {
  const out = [];
  let cur = null;
  const flush = () => {
    if (cur?.path !== undefined) {
      out.push({
        path: cur.path,
        head: cur.head ?? null,
        branch: cur.branch ?? null,
        detached: cur.detached ?? false,
        bare: cur.bare ?? false,
        locked: cur.locked ?? false,
        lockReason: cur.lockReason ?? null
      });
    }
  };
  for (const line of lines) {
    if (line.startsWith("worktree ")) {
      flush();
      cur = { path: nativePath(line.slice("worktree ".length)) };
    } else if (cur !== null && line.startsWith("HEAD ")) {
      cur.head = line.slice("HEAD ".length);
    } else if (cur !== null && line.startsWith("branch ")) {
      cur.branch = line.slice("branch ".length).replace(/^refs\/heads\//, "");
    } else if (cur !== null && line === "detached") {
      cur.detached = true;
    } else if (cur !== null && line === "bare") {
      cur.bare = true;
    } else if (cur !== null && (line === "locked" || line.startsWith("locked "))) {
      cur.locked = true;
      cur.lockReason = line.slice("locked ".length) || null;
    }
  }
  flush();
  return out;
}
function mergeBase2(a, b) {
  return {
    argv: ["merge-base", positional("mergeBase", "a", a), positional("mergeBase", "b", b)],
    absent: [1],
    parse: trimmedOrNull
  };
}
function logSubject(ref) {
  return {
    argv: ["log", "-1", "--format=%s", positional("logSubject", "ref", ref)],
    absent: [128],
    parse(r) {
      if (r.exitCode !== 0)
        return null;
      const out = r.stdout.replace(/\n+$/, "");
      return out === "" ? null : out;
    }
  };
}
function configRead(flags, key, opts) {
  const argv = ["config"];
  if (opts.scope !== undefined)
    argv.push(`--${opts.scope}`);
  argv.push(...flags, key);
  return argv;
}
function configGet(key, opts = {}) {
  return {
    argv: configRead(["--get"], configKey("configGet", key), opts),
    absent: [1],
    parse: trimmedOrNull
  };
}
function configGetAll(key, opts = {}) {
  return {
    argv: configRead(["--get-all", "-z"], configKey("configGetAll", key), opts),
    absent: [1],
    parse(r) {
      if (r.exitCode !== 0)
        return [];
      return r.stdout.split("\x00").slice(0, -1);
    }
  };
}
function configGetBool(key, opts = {}) {
  return {
    argv: configRead(["--type=bool", "--get"], configKey("configGetBool", key), opts),
    absent: [1],
    parse(r, ranArgv) {
      if (r.exitCode !== 0)
        return null;
      const out = r.stdout.trim();
      if (out === "true")
        return true;
      if (out === "false")
        return false;
      throw new CommandFailed(ranArgv, r);
    }
  };
}
function objectExists(rev) {
  return {
    argv: ["cat-file", "-e", positional("objectExists", "rev", rev)],
    absent: [1, 128],
    parse: (r) => r.exitCode === 0
  };
}
function lsRemote(remote, pattern, opts = {}) {
  const argv = ["ls-remote"];
  if (opts.heads)
    argv.push("--heads");
  if (opts.tags)
    argv.push("--tags");
  argv.push(positional("lsRemote", "remote", remote));
  if (pattern !== undefined)
    argv.push(positional("lsRemote", "pattern", pattern));
  return {
    argv,
    absent: NONE2,
    parse: (r) => parseRefRows(splitLines2(r.stdout))
  };
}
function checkIgnore(relPaths) {
  return {
    argv: ["check-ignore", "--stdin", "-z"],
    input: relPaths.join("\x00") + "\x00",
    absent: [1],
    parse: (r) => new Set(r.stdout.split("\x00").filter((c) => c !== ""))
  };
}
function checkIgnoreVerbose(relPaths) {
  return {
    argv: ["check-ignore", "-v", "--stdin", "-z"],
    input: relPaths.join("\x00") + "\x00",
    absent: [1],
    parse: (r) => {
      const f = r.stdout.split("\x00");
      const out = [];
      for (let i = 0;i + 3 < f.length; i += 4) {
        out.push({ source: f[i], line: Number(f[i + 1]), pattern: f[i + 2], path: f[i + 3] });
      }
      return out;
    }
  };
}
function checkAttr(attrs, relPaths) {
  return {
    argv: ["check-attr", "--stdin", "-z", ...attrs.map((a) => positional("checkAttr", "attr", a))],
    input: relPaths.join("\x00") + "\x00",
    absent: NONE2,
    parse: (r) => {
      const f = r.stdout.split("\x00");
      const out = [];
      for (let i = 0;i + 2 < f.length; i += 3) {
        out.push({ path: f[i], attr: f[i + 1], value: f[i + 2] });
      }
      return out;
    }
  };
}
function lsFiles(opts = {}) {
  const argv = ["ls-files", "-z"];
  if (opts.cached)
    argv.push("--cached");
  if (opts.others)
    argv.push("--others");
  if (opts.excludeStandard)
    argv.push("--exclude-standard");
  if (opts.directory)
    argv.push("--directory");
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return { argv, absent: NONE2, parse: nulFields };
}
function lsFilesTagged() {
  return {
    argv: ["ls-files", "-v", "-z"],
    absent: NONE2,
    parse(r) {
      const rows = [];
      for (const chunk of r.stdout.split("\x00")) {
        if (chunk.length < 3 || chunk[1] !== " ")
          continue;
        rows.push({ tag: chunk[0], path: chunk.slice(2) });
      }
      return rows;
    }
  };
}
var STAGE_ROW = /^(\d+) ([0-9a-f]+) ([0123])\t(.*)$/s;
function submodules() {
  return {
    argv: ["ls-files", "--stage", "-z"],
    absent: NONE2,
    parse(r) {
      const rows = [];
      const seen = new Set;
      for (const chunk of r.stdout.split("\x00")) {
        const m = STAGE_ROW.exec(chunk);
        if (m === null || m[1] !== "160000" || seen.has(m[4]))
          continue;
        seen.add(m[4]);
        rows.push({ path: m[4], commit: m[2] });
      }
      return rows;
    }
  };
}
var REF_FORMAT = "%(objectname)%09%(refname)";
function forEachRef(pattern, opts = {}) {
  const argv = ["for-each-ref", `--format=${opts.format ?? REF_FORMAT}`];
  if (opts.sort !== undefined)
    argv.push(`--sort=${opts.sort}`);
  if (opts.count !== undefined)
    argv.push(`--count=${opts.count}`);
  if (opts.contains !== undefined)
    argv.push(`--contains=${opts.contains}`);
  for (const p of typeof pattern === "string" ? [pattern] : pattern) {
    argv.push(positional("forEachRef", "pattern", p));
  }
  return { argv, absent: NONE2, parse: lines };
}
function parseRefRows(rows) {
  const out = [];
  for (const row of rows) {
    const tab = row.indexOf("\t");
    if (tab <= 0)
      continue;
    out.push({ sha: row.slice(0, tab), ref: row.slice(tab + 1) });
  }
  return out;
}
function diffNameOnly(opts = {}) {
  const argv = ["diff", "--name-only", "-z"];
  if (opts.cached)
    argv.push("--cached");
  if (opts.diffFilter !== undefined)
    argv.push(`--diff-filter=${opts.diffFilter}`);
  for (const token of opts.rangeArgs ?? [])
    argv.push(positional("diffNameOnly", "rangeArgs", token));
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return { argv, absent: NONE2, parse: nulFields };
}
function diffStat(opts = {}) {
  const argv = ["diff", "--stat"];
  for (const token of opts.rangeArgs ?? [])
    argv.push(positional("diffStat", "rangeArgs", token));
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return { argv, absent: NONE2, parse: (r) => r.stdout };
}
function diffCheck(opts = {}) {
  const argv = ["diff", "--check"];
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return {
    argv,
    absent: [1, 2],
    parse: (r) => ({ ok: r.exitCode === 0, output: r.stdout })
  };
}
function hasStagedChanges() {
  return {
    argv: ["diff", "--cached", "--quiet"],
    absent: [1],
    parse: (r) => r.exitCode === 1
  };
}
function diffNameStatus(opts = {}) {
  const argv = ["diff", "--no-color", "--no-relative", "--name-status", "-z"];
  if (opts.cached)
    argv.push("--cached");
  if (opts.noRenames)
    argv.push("--no-renames");
  const range = optionalPositional("diffNameStatus", "range", opts.range);
  pushRevAndPaths(argv, range, opts.paths);
  return { argv, absent: NONE2, parse: nameStatusEntries };
}
function log(opts = {}) {
  const argv = ["log"];
  if (opts.format !== undefined)
    argv.push(`--format=${opts.format}`);
  if (opts.maxCount !== undefined)
    argv.push(`--max-count=${opts.maxCount}`);
  if (opts.noMerges)
    argv.push("--no-merges");
  if (opts.reverse)
    argv.push("--reverse");
  if (opts.noRenames)
    argv.push("--no-renames");
  if (opts.nameStatus)
    argv.push("--name-status");
  if (opts.numstat)
    argv.push("--numstat");
  if (opts.relative)
    argv.push("--relative");
  if (opts.rev !== undefined)
    argv.push(positional("log", "rev", opts.rev));
  if (opts.range !== undefined)
    argv.push(positional("log", "range", opts.range));
  if (opts.notRefs !== undefined && opts.notRefs.length > 0) {
    argv.push("--not", ...opts.notRefs.map((ref) => positional("log", "notRefs", ref)));
  }
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return { argv, absent: NONE2, parse: (r) => r.stdout };
}
function lsTree(rev, opts = {}) {
  const argv = ["ls-tree", "-z"];
  if (opts.recursive)
    argv.push("-r");
  if (opts.long)
    argv.push("--long");
  argv.push(positional("lsTree", "rev", rev));
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return {
    argv,
    absent: NONE2,
    parse(r) {
      const out = [];
      for (const record of nulFields(r)) {
        const tab = record.indexOf("\t");
        if (tab < 0)
          continue;
        const meta = record.slice(0, tab).split(/\s+/).filter((f) => f !== "");
        const [mode, type, sha, size] = meta;
        if (mode === undefined || type === undefined || sha === undefined)
          continue;
        out.push({
          mode,
          type,
          sha,
          sizeBytes: size === undefined || size === "-" ? null : Number(size),
          path: record.slice(tab + 1)
        });
      }
      return out;
    }
  };
}
function diffText(rev, opts = {}) {
  const argv = ["diff", ...PLAIN_PATCH, unifiedArg("diffText", opts.context)];
  if (opts.staged === true)
    argv.push("--cached");
  if (opts.binary === true)
    argv.push("--binary");
  if (opts.findRenames === true)
    argv.push("-M");
  pushRevAndPaths(argv, optionalPositional("diffText", "rev", rev), opts.paths);
  return { argv, env: PLAIN_PATCH_ENV, absent: NONE2, parse: (r) => r.stdout };
}
function diffAddedFile(relPath, opts = {}) {
  return {
    argv: [
      "diff",
      ...PLAIN_PATCH,
      unifiedArg("diffAddedFile", opts.context),
      "--no-index",
      "--",
      "/dev/null",
      relPath
    ],
    env: PLAIN_PATCH_ENV,
    absent: [1],
    parse(r, ranArgv) {
      if (r.exitCode !== 0 && r.stdout === "")
        throw new CommandFailed(ranArgv, r);
      return r.stdout;
    }
  };
}
function diffTree(rev, opts = {}) {
  const argv = ["diff-tree", "-r", "--no-commit-id"];
  if (opts.root)
    argv.push("--root");
  if (opts.noRenames)
    argv.push("--no-renames");
  if (opts.findRenames)
    argv.push("-M");
  argv.push("--name-status", "-z", positional("diffTree", "rev", rev));
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return { argv, absent: NONE2, parse: nameStatusEntries };
}
function diffTreeNumstat(rev, opts = {}) {
  const argv = ["diff-tree", "-r", "--no-commit-id"];
  if (opts.root)
    argv.push("--root");
  if (opts.noRenames)
    argv.push("--no-renames");
  argv.push("--numstat", "-z", positional("diffTreeNumstat", "rev", rev));
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return {
    argv,
    absent: NONE2,
    parse(r) {
      const out = [];
      for (const record of nulFields(r)) {
        const firstTab = record.indexOf("\t");
        const secondTab = firstTab < 0 ? -1 : record.indexOf("\t", firstTab + 1);
        if (secondTab < 0)
          continue;
        const added = record.slice(0, firstTab);
        const deleted = record.slice(firstTab + 1, secondTab);
        out.push({
          path: record.slice(secondTab + 1),
          linesAdded: added === "-" ? null : Number(added),
          linesDeleted: deleted === "-" ? null : Number(deleted)
        });
      }
      return out;
    }
  };
}
function grep(pattern, opts = {}) {
  const argv = ["grep"];
  if (opts.lineNumber)
    argv.push("-n");
  if (opts.extendedRegexp)
    argv.push("-E");
  if (opts.noColor)
    argv.push("--no-color");
  argv.push("-e", pattern);
  if (opts.paths !== undefined && opts.paths.length > 0)
    argv.push("--", ...opts.paths);
  return { argv, absent: [1], parse: lines };
}
function isAncestor(a, b) {
  return {
    argv: [
      "merge-base",
      "--is-ancestor",
      positional("isAncestor", "a", a),
      positional("isAncestor", "b", b)
    ],
    absent: [1],
    parse: (r) => r.exitCode === 0
  };
}
function cherry(upstream, head) {
  const argv = ["cherry", positional("cherry", "upstream", upstream)];
  if (head !== undefined)
    argv.push(positional("cherry", "head", head));
  return {
    argv,
    absent: NONE2,
    parse(r, ranArgv) {
      const out = [];
      for (const line of r.stdout.split(`
`)) {
        if (line === "")
          continue;
        const m = /^([+-]) ([0-9a-f]{40}|[0-9a-f]{64})$/.exec(line);
        if (m === null)
          throw new CommandFailed(ranArgv, r);
        out.push({ sha: m[2], equivalent: m[1] === "-" });
      }
      return out;
    }
  };
}
function commitTree(tree, opts) {
  const argv = ["commit-tree", positional("commitTree", "tree", tree)];
  for (const parent of opts.parents ?? []) {
    argv.push("-p", positional("commitTree", "parent", parent));
  }
  argv.push("-m", opts.message);
  return { argv, absent: NONE2, parse: shaReply };
}
function readTree(rev) {
  return { argv: ["read-tree", positional("readTree", "rev", rev)], absent: NONE2, parse: nothing };
}
function writeTree() {
  return { argv: ["write-tree"], absent: NONE2, parse: shaReply };
}
var FULL_SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
function shaReply(r, ranArgv) {
  const sha = r.stdout.trim();
  if (!FULL_SHA.test(sha))
    throw new CommandFailed(ranArgv, r);
  return sha;
}
function hashObject(content, opts = {}) {
  const argv = ["hash-object"];
  if (opts.write)
    argv.push("-w");
  argv.push("--stdin");
  return { argv, input: content, absent: NONE2, parse: shaReply };
}
var TREE_MODE_TYPES = {
  "100644": "blob",
  "100755": "blob",
  "120000": "blob",
  "040000": "tree",
  "160000": "commit"
};
var HFS_IGNORED = /[\u200C-\u200F\u202A-\u202E\u206A-\u206F\uFEFF]/gu;
var asciiLower = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase());
function hfsReadsAs(name, needle) {
  return asciiLower(name.replace(HFS_IGNORED, "")) === `.${needle}`;
}
function ntfsTailIsEmpty(rest) {
  return /^[. ]*(?:$|:)/.test(rest);
}
function hfsPart(name) {
  return process.platform === "win32" ? name.split("\\")[0] : name;
}
function readsAsDotGit(name) {
  if (hfsReadsAs(hfsPart(name), "git"))
    return true;
  for (const part of name.split("\\")) {
    const lower = asciiLower(part);
    if (lower.startsWith(".git") && ntfsTailIsEmpty(part.slice(4)))
      return true;
    if (lower.startsWith("git~1") && ntfsTailIsEmpty(part.slice(5)))
      return true;
    if (part.includes(":"))
      return false;
  }
  return false;
}
function readsAsDotGitmodules(name) {
  if (hfsReadsAs(hfsPart(name), "gitmodules"))
    return true;
  if (ntfsReadsAsDotGitmodules(name))
    return true;
  for (let i = name.indexOf("\\");i !== -1; i = name.indexOf("\\", i + 1)) {
    if (ntfsReadsAsDotGitmodules(name.slice(i + 1)))
      return true;
  }
  return false;
}
function ntfsReadsAsDotGitmodules(name) {
  const lower = asciiLower(name);
  if (lower.startsWith(".gitmodules"))
    return ntfsTailIsEmpty(name.slice(11));
  if (/^gitmod~[1-4]/.test(lower))
    return ntfsTailIsEmpty(name.slice(8));
  const prefix = "gi7eba";
  let sawTilde = false;
  let i = 0;
  for (;i < 8; i++) {
    const c = lower[i];
    if (c === undefined)
      return false;
    if (sawTilde) {
      if (c < "0" || c > "9")
        return false;
    } else if (c === "~") {
      i++;
      const d = lower[i];
      if (d === undefined || d < "1" || d > "9")
        return false;
      sawTilde = true;
    } else if (i >= 6 || c !== prefix[i]) {
      return false;
    }
  }
  return ntfsTailIsEmpty(name.slice(i));
}
function mktree(entries) {
  const names = new Set;
  const records = [];
  for (const { mode, type: given, sha, path } of entries) {
    const bad = (why) => new TypeError(`typed-git: mktree: entry ${JSON.stringify(path)} ${why}`);
    const type = TREE_MODE_TYPES[mode];
    if (type === undefined)
      throw bad(`has mode ${JSON.stringify(mode)}, which git does not write`);
    if (given !== undefined && given !== type) {
      throw bad(`has type ${JSON.stringify(given)}, but mode ${mode} is a ${type}`);
    }
    if (!FULL_SHA.test(sha))
      throw bad(`needs a full sha (got ${JSON.stringify(sha)})`);
    if (path === "" || path === "." || path === ".." || readsAsDotGit(path)) {
      throw bad("is not a name git allows in a tree");
    }
    if (path.includes("/") || path.includes("\x00")) {
      throw bad('must be one name, without "/" or NUL');
    }
    if (mode !== "100644" && mode !== "100755" && readsAsDotGitmodules(path)) {
      throw bad(`is read by git as .gitmodules, which must be a file (got mode ${mode})`);
    }
    if (names.has(path))
      throw bad("appears twice");
    names.add(path);
    records.push(`${mode} ${type} ${sha}	${path}\x00`);
  }
  return { argv: ["mktree", "-z"], input: records.join(""), absent: NONE2, parse: shaReply };
}
function aheadBehind(base, tip) {
  positional("aheadBehind", "tip", tip);
  const argv = [
    "rev-list",
    "--left-right",
    "--count",
    `${positional("aheadBehind", "base", base)}...${tip}`
  ];
  return {
    argv,
    absent: NONE2,
    parse(r, ranArgv) {
      const m = /^(\d+)\s+(\d+)/.exec(r.stdout);
      if (m === null)
        throw new CommandFailed(ranArgv, r);
      return { behind: Number(m[1]), ahead: Number(m[2]) };
    }
  };
}
function remote() {
  return { argv: ["remote"], absent: NONE2, parse: trimmedLines };
}
function remoteGetUrl(name, opts = {}) {
  const argv = ["remote", "get-url"];
  if (opts.push)
    argv.push("--push");
  argv.push(positional("remoteGetUrl", "name", name));
  return { argv, absent: [2], parse: trimmedOrNull };
}
function remoteGetUrls(name, opts = {}) {
  const argv = ["remote", "get-url", "--all"];
  if (opts.push)
    argv.push("--push");
  argv.push(positional("remoteGetUrls", "name", name));
  return { argv, absent: [2], parse: trimmedLines };
}
function remoteHead(remote) {
  return {
    argv: ["ls-remote", "--symref", positional("remoteHead", "remote", remote), "HEAD"],
    absent: NONE2,
    parse(r) {
      for (const line of splitLines2(r.stdout)) {
        const m = /^ref: (\S+)\tHEAD$/.exec(line);
        if (m !== null)
          return m[1];
      }
      return null;
    }
  };
}
function fetch(remote, refspec, opts = {}) {
  const argv = ["fetch"];
  if (opts.quiet)
    argv.push("--quiet");
  pushFetchFlags(argv, opts);
  if (opts.depth !== undefined)
    argv.push(depthArg("fetch", opts.depth));
  if (opts.noTags)
    argv.push("--no-tags");
  argv.push(positional("fetch", "remote", remote));
  if (refspec !== undefined) {
    for (const spec of typeof refspec === "string" ? [refspec] : refspec) {
      argv.push(positional("fetch", "refspec", spec));
    }
  }
  return { argv, absent: NONE2, parse: nothing };
}
function pushFetchFlags(argv, opts) {
  if (opts.prune === true)
    argv.push("--prune");
  else if (opts.prune === false)
    argv.push("--no-prune");
  if (opts.refmap !== undefined)
    argv.push(`--refmap=${opts.refmap}`);
  if (opts.noWriteFetchHead)
    argv.push("--no-write-fetch-head");
}
function fetchMany(remotes, opts = {}) {
  if (remotes.length === 0)
    throw new TypeError("typed-git: fetchMany: no remote given");
  const argv = ["fetch", "--multiple"];
  if (opts.quiet)
    argv.push("--quiet");
  pushFetchFlags(argv, { ...opts, refmap: undefined });
  if (opts.noTags)
    argv.push("--no-tags");
  if (opts.jobs !== undefined) {
    if (!Number.isSafeInteger(opts.jobs) || opts.jobs < 1) {
      throw new TypeError(`typed-git: fetchMany: jobs must be a positive integer (got ${shown(opts.jobs)})`);
    }
    argv.push(`--jobs=${opts.jobs}`);
  }
  for (const remote of remotes)
    argv.push(positional("fetchMany", "remote", remote));
  return { argv, absent: NONE2, parse: nothing };
}
function add(paths, opts = {}) {
  const argv = ["add"];
  if (opts.all)
    argv.push("--all");
  if (opts.update)
    argv.push("--update");
  if (opts.intentToAdd)
    argv.push("--intent-to-add");
  argv.push("--", ...paths);
  return { argv, absent: NONE2, parse: nothing };
}
function commit(opts) {
  if (opts.paths !== undefined && opts.paths.length === 0) {
    throw new TypeError("typed-git: commit: paths is empty; omit it to commit everything staged");
  }
  const pathArgs = opts.paths === undefined ? [] : ["--", ...opts.paths];
  const argv = ["commit"];
  if (opts.allowEmpty)
    argv.push("--allow-empty");
  if (opts.amend)
    argv.push("--amend");
  if (opts.noVerify)
    argv.push("--no-verify");
  if (opts.signoff)
    argv.push("--signoff");
  if (opts.messageStdin !== undefined) {
    argv.push("-F", "-", ...pathArgs);
    return { argv, input: opts.messageStdin, absent: NONE2, parse: nothing };
  }
  if (opts.messageFile !== undefined)
    argv.push("-F", opts.messageFile);
  else {
    argv.push("-m", opts.message ?? "");
    if (opts.body !== undefined)
      argv.push("-m", opts.body);
  }
  argv.push(...pathArgs);
  return { argv, absent: NONE2, parse: nothing };
}
function configSet(key, value, opts = {}) {
  const argv = ["config"];
  if (opts.scope !== undefined)
    argv.push(`--${opts.scope}`);
  argv.push(positional("configSet", "key", key), value);
  return { argv, absent: NONE2, parse: nothing };
}
function configRemoveSection(name) {
  return {
    argv: ["config", "--remove-section", positional("configRemoveSection", "name", name)],
    absent: [128],
    parse: (r) => r.exitCode === 0
  };
}
function init(path, opts = {}) {
  const argv = ["init"];
  if (opts.quiet)
    argv.push("--quiet");
  if (opts.bare)
    argv.push("--bare");
  if (opts.initialBranch !== undefined)
    argv.push("-b", opts.initialBranch);
  const target = optionalPositional("init", "path", path);
  if (target !== undefined)
    argv.push(target);
  return { argv, absent: NONE2, parse: nothing };
}
function clone2(url, dest, opts = {}) {
  const argv = ["clone"];
  if (opts.quiet)
    argv.push("--quiet");
  if (opts.bare)
    argv.push("--bare");
  if (opts.mirror)
    argv.push("--mirror");
  if (opts.singleBranch)
    argv.push("--single-branch");
  if (opts.noTags)
    argv.push("--no-tags");
  if (opts.depth !== undefined)
    argv.push(depthArg("clone", opts.depth));
  if (opts.branch !== undefined)
    argv.push("--branch", opts.branch);
  argv.push(positional("clone", "url", url));
  const target = optionalPositional("clone", "dest", dest);
  if (target !== undefined)
    argv.push(target);
  return { argv, absent: NONE2, parse: nothing };
}
function forceWithLeaseArg(lease) {
  if (lease.ref === "")
    throw new Error("force-with-lease: ref is empty");
  if (lease.expect === "") {
    throw new Error(`force-with-lease: empty expected oid for ${lease.ref}; use null for "absent"`);
  }
  return `--force-with-lease=${lease.ref}:${lease.expect ?? ""}`;
}
function forceWithLeaseArgs(verb, lease) {
  if (lease === undefined || lease === false)
    return [];
  if (lease === true)
    return ["--force-with-lease"];
  if (Array.isArray(lease)) {
    if (lease.length === 0)
      throw new TypeError(`typed-git: ${verb}: forceWithLease list is empty`);
    return lease.map(forceWithLeaseArg);
  }
  if (typeof lease === "object" && lease !== null)
    return [forceWithLeaseArg(lease)];
  throw new Error(`force-with-lease: unsupported value ${JSON.stringify(lease)}`);
}
var GIT_PUSH_DOCS = "https://git-scm.com/docs/git-push";
var PUSH_REJECTIONS = Object.freeze({
  stale: {
    message: "The remote ref is not where the lease expected it.",
    explanation: "With `--force-with-lease`, git compares the remote ref with the expected value before it sends anything. They differed, so someone else pushed to the ref since you last looked, and git refused rather than overwrite their work. A create-only lease fails this way when the ref exists. `remote ref updated since checkout` is the same check under `--force-if-includes`.",
    hint: "Fetch, look at what changed, and push again with the new expected value.",
    docs: `${GIT_PUSH_DOCS}#Documentation/git-push.txt---force-with-lease`
  },
  "non-fast-forward": {
    message: "The push would discard commits on the remote.",
    explanation: "The remote ref has commits that the pushed commit does not contain, and the push was not forced. `fetch first` says the same when this git does not have the remote commits at all; `needs force` when the remote ref or the pushed object is not a commit.",
    hint: "Fetch and integrate the remote commits, or force the push with a pinned lease.",
    docs: `${GIT_PUSH_DOCS}#_note_about_fast_forwards`
  },
  "tag-exists": {
    message: "The tag already exists on the remote.",
    explanation: "git does not move an existing tag unless the push is forced, so a retry fails the same way.",
    hint: "Push a new tag name, or force the push if replacing the tag is intended.",
    docs: `${GIT_PUSH_DOCS}#_push_rules`
  },
  "already-exists": {
    message: "Another push created the ref first.",
    explanation: "The push would have created the ref, but when the remote locked it, it already existed: another writer won a race on the remote. git before 2.51 reports this as `failed to update ref`, with `reference already exists` in a `remote: error:` line.",
    hint: "Fetch, look at the ref the other push created, and decide whether to push again.",
    docs: `${GIT_PUSH_DOCS}#Documentation/git-push.txt---force-with-lease`
  },
  "ref-conflict": {
    message: "The ref name collides with another ref on the remote.",
    explanation: "Ref names are paths, so `refs/heads/x` and `refs/heads/x/child` cannot both exist: one would have to be a file and a directory at once. The remote already has one of them. git before 2.51 reports this as `failed to update ref`, with the cause in a `remote: error:` line.",
    hint: "Pick a name that is not a prefix or an extension of an existing ref, or delete the other ref first.",
    docs: `${GIT_PUSH_DOCS}#_output`
  },
  "lock-failed": {
    message: "The remote ref moved while the push was updating it.",
    explanation: "The lease check passed, but when the remote locked the ref to update it, the ref no longer held the expected value, or no longer existed. Another push won a race on the remote. git before 2.51 reports this as `failed to update ref`, with `is at … but expected …` in a `remote: error:` line.",
    hint: "Treat it like a stale lease: fetch, look at what changed, and push again.",
    docs: `${GIT_PUSH_DOCS}#Documentation/git-push.txt---force-with-lease`
  },
  "hook-declined": {
    message: "A hook on the remote refused the push.",
    explanation: "The remote's `pre-receive` hook refuses the whole push; its `update` hook refuses one ref. GitHub reports branch protection as `protected branch hook declined`. The hook's own message is in the `remote:` lines on stderr.",
    hint: "Read the hook's message on stderr, which says what the remote requires.",
    docs: "https://git-scm.com/docs/githooks#pre-receive"
  },
  "atomic-failed": {
    message: "Another ref in this atomic push failed, so this one was not updated.",
    explanation: "With `--atomic` the remote updates every ref or none. This ref was fine on its own; another ref in the same push carries the real reason. The client says `atomic push failed` when it refused locally, the remote `atomic transaction failed`.",
    hint: "Look at the other refs in the report for the cause.",
    docs: `${GIT_PUSH_DOCS}#Documentation/git-push.txt---atomic`
  },
  other: {
    message: "git refused the ref for a reason this library does not classify.",
    explanation: "The reason text is kept verbatim. Common ones are a stale lock file or an unwritable refs directory on the remote, and the remote's safety settings, such as `receive.denyCurrentBranch` or `receive.denyDeletes`.",
    hint: "Read `rawReason` and `detail` on the ref, and the remote lines on stderr.",
    docs: `${GIT_PUSH_DOCS}#_output`
  }
});
var PUSH_REF_LINE = /^([ +\-*!=])\t([^\t]*)\t(.*)$/;
var LOCK_DETAIL = /^remote: (?:error: )?(cannot lock ref '([^']+)': .*?)\s*$/gm;
var LOCK_FILE = /unable to create '[^']*\.lock'/;
function pushRejection(reason, detail) {
  const r = (reason ?? "").toLowerCase();
  const d = (detail ?? "").toLowerCase();
  if (r === "stale info" || r === "remote ref updated since checkout")
    return "stale";
  if (r === "non-fast-forward" || r === "fetch first" || r === "needs force") {
    return "non-fast-forward";
  }
  if (r === "already exists")
    return "tag-exists";
  if (r.includes("hook declined"))
    return "hook-declined";
  if (r === "atomic push failed" || r === "atomic transaction failed")
    return "atomic-failed";
  if (r === "refname conflict")
    return "ref-conflict";
  if (r === "incorrect old value provided" || r === "reference does not exist") {
    return "lock-failed";
  }
  const text = `${r}
${d}`;
  if (LOCK_FILE.test(text))
    return "other";
  if (/' exists; cannot create '/.test(text))
    return "ref-conflict";
  if (text.includes(" but expected ") || text.includes("unable to resolve reference")) {
    return "lock-failed";
  }
  if (text.includes("reference already exists"))
    return "already-exists";
  return "other";
}
function parsePushReport(stdout, stderr) {
  const details = new Map;
  for (const m of stderr.matchAll(LOCK_DETAIL)) {
    const queue = details.get(m[2]) ?? [];
    queue.push(m[1]);
    details.set(m[2], queue);
  }
  const refs = [];
  for (const line of stdout.split(`
`)) {
    const m = PUSH_REF_LINE.exec(line.replace(/\r$/, ""));
    if (m === null)
      continue;
    const [, flag, pair, status] = m;
    const colon = pair.indexOf(":");
    const dst = pair.slice(colon + 1);
    const open = status.indexOf(" (");
    const hasReason = open >= 0 && status.endsWith(")");
    const rawReason = hasReason ? status.slice(open + 2, -1) : null;
    const fields = {
      src: pair.slice(0, colon),
      dst,
      summary: hasReason ? status.slice(0, open) : status,
      rawReason
    };
    if (flag === "!") {
      const detail = details.get(dst)?.shift() ?? null;
      refs.push({ ...fields, flag, rejection: pushRejection(rawReason, detail), detail });
    } else {
      refs.push({ ...fields, flag });
    }
  }
  return { refs, stderr };
}
function push(remote, refspec, opts = {}) {
  const specs = typeof refspec === "string" ? [refspec] : refspec;
  if (specs.length === 0)
    throw new TypeError("typed-git: push: refspec list is empty");
  const argv = ["push", "--porcelain"];
  if (opts.delete)
    argv.push("--delete");
  if (opts.atomic)
    argv.push("--atomic");
  argv.push(...forceWithLeaseArgs("push", opts.forceWithLease));
  argv.push(positional("push", "remote", remote));
  for (const spec of specs)
    argv.push(positional("push", "refspec", spec));
  return {
    argv,
    env: C_LOCALE,
    absent: [1],
    parse(r, ranArgv) {
      const report = parsePushReport(r.stdout, r.stderr);
      if (r.exitCode !== 0 && !report.refs.some((ref) => ref.flag === "!")) {
        throw new CommandFailed(ranArgv, r);
      }
      return report;
    }
  };
}
function resetHard(rev) {
  return {
    argv: ["reset", "--hard", positional("resetHard", "rev", rev)],
    absent: NONE2,
    parse: nothing
  };
}
function clean(opts = {}) {
  const flags = `${opts.nested ? "-ff" : "-f"}${opts.directories ? "d" : ""}`;
  return { argv: ["clean", flags], absent: NONE2, parse: nothing };
}
function deleteBranch(name, opts = {}) {
  return {
    argv: ["branch", opts.force ? "-D" : "-d", positional("deleteBranch", "name", name)],
    absent: NONE2,
    parse: nothing
  };
}
function deleteRef(ref, opts) {
  return {
    argv: [
      "update-ref",
      "-d",
      positional("deleteRef", "ref", ref),
      positional("deleteRef", "expected", opts.expected)
    ],
    absent: NONE2,
    parse: nothing
  };
}
function updateRef(ref, sha, opts) {
  const name = positional("updateRef", "ref", ref);
  if (name !== "HEAD" && !name.startsWith("refs/")) {
    throw new TypeError(`typed-git: updateRef: ref must be HEAD or start with "refs/" (got ${JSON.stringify(ref)})`);
  }
  const argv = ["update-ref"];
  if (opts.reason !== undefined)
    argv.push("-m", opts.reason);
  argv.push(name, positional("updateRef", "sha", sha));
  if (opts.oldSha === null) {
    argv.push("");
  } else if (opts.oldSha === undefined) {
    throw new TypeError('typed-git: updateRef: oldSha is required: the sha the ref holds now, or null for "must not exist"');
  } else {
    const old = positional("updateRef", "oldSha", opts.oldSha);
    if (!FULL_SHA.test(old)) {
      throw new TypeError(`typed-git: updateRef: oldSha must be a full sha, or null for "must not exist" (got ${JSON.stringify(old)})`);
    }
    argv.push(old);
  }
  return { argv, absent: NONE2, parse: nothing };
}
function worktreeAdd(path, opts = {}) {
  if (opts.resetBranch && opts.branch === undefined) {
    throw new TypeError("typed-git: worktreeAdd: resetBranch needs a branch");
  }
  const argv = ["worktree", "add"];
  if (opts.detach)
    argv.push("--detach");
  if (opts.branch !== undefined) {
    argv.push(opts.resetBranch ? "-B" : "-b", positional("worktreeAdd", "branch", opts.branch));
  }
  argv.push(positional("worktreeAdd", "path", path));
  const start = optionalPositional("worktreeAdd", "startPoint", opts.startPoint);
  if (start !== undefined)
    argv.push(start);
  return { argv, absent: NONE2, parse: nothing };
}
function worktreeRemove(path, opts = {}) {
  const argv = ["worktree", "remove"];
  if (opts.force)
    argv.push("--force");
  argv.push(positional("worktreeRemove", "path", path));
  return { argv, absent: NONE2, parse: nothing };
}
function worktreeMove(from, to, opts = {}) {
  const argv = ["worktree", "move"];
  if (opts.force)
    argv.push("--force");
  argv.push(positional("worktreeMove", "from", from), positional("worktreeMove", "to", to));
  return { argv, absent: NONE2, parse: nothing };
}
function worktreeUnlock(path) {
  return {
    argv: ["worktree", "unlock", positional("worktreeUnlock", "path", path)],
    absent: NONE2,
    parse: nothing
  };
}
function worktreePrune() {
  return { argv: ["worktree", "prune"], absent: NONE2, parse: nothing };
}
function submoduleUpdate() {
  return {
    argv: [
      "-c",
      "protocol.file.allow=never",
      "-c",
      "protocol.ext.allow=never",
      "submodule",
      "update",
      "--init",
      "--recursive",
      "--checkout"
    ],
    absent: NONE2,
    parse: nothing
  };
}
function remoteAdd(name, url) {
  return {
    argv: [
      "remote",
      "add",
      positional("remoteAdd", "name", name),
      positional("remoteAdd", "url", url)
    ],
    absent: NONE2,
    parse: nothing
  };
}
function remoteSetHead(remote, opts) {
  const given = [opts.branch !== undefined, opts.auto === true, opts.delete === true];
  if (given.filter(Boolean).length !== 1) {
    throw new TypeError("typed-git: remoteSetHead: pass exactly one of branch, auto, delete");
  }
  const argv = ["remote", "set-head", positional("remoteSetHead", "remote", remote)];
  if (opts.branch !== undefined)
    argv.push(positional("remoteSetHead", "branch", opts.branch));
  else if (opts.auto)
    argv.push("--auto");
  else
    argv.push("--delete");
  return { argv, absent: NONE2, parse: nothing };
}
function remoteSetBranches(remote, branches, opts = {}) {
  if (branches.length === 0) {
    throw new TypeError("typed-git: remoteSetBranches: branches is empty");
  }
  const argv = ["remote", "set-branches"];
  if (opts.add)
    argv.push("--add");
  argv.push(positional("remoteSetBranches", "remote", remote));
  for (const b of branches)
    argv.push(positional("remoteSetBranches", "branch", b));
  return { argv, absent: NONE2, parse: nothing };
}
function gc(opts = {}) {
  const argv = ["gc"];
  if (opts.auto)
    argv.push("--auto");
  if (opts.aggressive)
    argv.push("--aggressive");
  if (opts.prune === false)
    argv.push("--no-prune");
  else if (opts.prune !== undefined) {
    if (opts.prune === "")
      throw new TypeError("typed-git: gc: prune is empty");
    argv.push(`--prune=${opts.prune}`);
  }
  if (opts.quiet)
    argv.push("--quiet");
  return { argv, absent: NONE2, parse: nothing };
}
var CONFLICT_MERGE_IN = /^CONFLICT \([^)]*\): Merge conflict in (.+)$/;
var CONFLICT_MODIFY_DELETE = /^CONFLICT \(modify\/delete\): (.+?) deleted in .+? and modified in /;
var RERERE_RESOLVED = /^Resolved '(.+)' using previous resolution\.$/;
function rerereReplayed(stderr) {
  const seen = new Set;
  for (const line of stderr.split(`
`)) {
    const m = RERERE_RESOLVED.exec(line.replace(/\r$/, ""));
    if (m?.[1] !== undefined)
      seen.add(m[1]);
  }
  return [...seen];
}
function conflictPaths(stdout) {
  const seen = new Set;
  for (const line of stdout.split(`
`)) {
    const m = CONFLICT_MERGE_IN.exec(line) ?? CONFLICT_MODIFY_DELETE.exec(line);
    if (m?.[1] !== undefined)
      seen.add(m[1]);
  }
  return [...seen];
}
function conflictOrThrow(argv, r) {
  if (r.stdout.trim() === "")
    throw new CommandFailed(argv, r);
  const replayed = rerereReplayed(r.stderr);
  return {
    status: "conflict",
    conflicts: conflictPaths(r.stdout),
    ...replayed.length > 0 ? { rerereReplayed: replayed } : {}
  };
}
function merge2(ref, opts = {}) {
  const argv = ["merge", "--no-edit"];
  if (opts.noFf)
    argv.push("--no-ff");
  if (opts.noCommit)
    argv.push("--no-commit");
  if (opts.ffOnly)
    argv.push("--ff-only");
  if (opts.message !== undefined)
    argv.push("-m", opts.message);
  argv.push(positional("merge", "ref", ref));
  const verb = {
    argv,
    env: C_LOCALE,
    absent: [1],
    parse(r, ranArgv) {
      if (r.exitCode !== 0)
        return conflictOrThrow(ranArgv, r);
      return {
        status: "clean",
        fastForward: /^Fast-forward$/m.test(r.stdout),
        alreadyUpToDate: /^Already up[- ]to[- ]date\.?$/m.test(r.stdout)
      };
    }
  };
  return verb;
}
function mergeAbort() {
  return { argv: ["merge", "--abort"], absent: NONE2, parse: nothing };
}
function rebase(onto, opts = {}) {
  const argv = ["rebase"];
  if (opts.autostash)
    argv.push("--autostash");
  if (opts.upstream === undefined) {
    if (opts.forkPoint)
      argv.push("--fork-point");
    argv.push(positional("rebase", "onto", onto));
  } else {
    argv.push("--onto", positional("rebase", "onto", onto), positional("rebase", "upstream", opts.upstream));
  }
  const verb = {
    argv,
    env: C_LOCALE,
    absent: [1],
    parse(r, ranArgv) {
      if (r.exitCode !== 0)
        return conflictOrThrow(ranArgv, r);
      return {
        status: "clean",
        alreadyUpToDate: /is up to date/m.test(r.stdout)
      };
    }
  };
  return verb;
}
function rebaseAbort() {
  return { argv: ["rebase", "--abort"], absent: NONE2, parse: nothing };
}
function rebaseContinue() {
  const verb = {
    argv: ["-c", "core.editor=true", "rebase", "--continue"],
    env: C_LOCALE,
    absent: [1],
    parse(r, ranArgv) {
      if (r.exitCode !== 0)
        return conflictOrThrow(ranArgv, r);
      return { status: "clean", alreadyUpToDate: false };
    }
  };
  return verb;
}
function mergeTree(ours, theirs, opts = {}) {
  const argv = ["merge-tree", "--write-tree", "--name-only", "-z"];
  if (opts.mergeBase !== undefined)
    argv.push(`--merge-base=${opts.mergeBase}`);
  argv.push(positional("mergeTree", "ours", ours), positional("mergeTree", "theirs", theirs));
  return {
    argv,
    needs: opts.mergeBase === undefined ? "merge-tree --write-tree" : "merge-tree --merge-base",
    absent: [1],
    parse(r, ranArgv) {
      const fields = r.stdout.split("\x00");
      const tree = fields[0] ?? "";
      if (tree === "")
        throw new CommandFailed(ranArgv, r);
      if (r.exitCode === 0)
        return { status: "clean", tree };
      const conflicts = [];
      for (const field of fields.slice(1)) {
        if (field === "")
          break;
        conflicts.push(field);
      }
      return { status: "conflict", tree, conflicts };
    }
  };
}
var UNMERGED_ROW = /^(\d+) ([0-9a-f]+) ([123])\t(.*)$/s;
function lsFilesUnmerged() {
  return {
    argv: ["ls-files", "-u", "-z"],
    absent: NONE2,
    parse(r) {
      const rows = [];
      for (const chunk of r.stdout.split("\x00")) {
        const m = UNMERGED_ROW.exec(chunk);
        if (m === null)
          continue;
        rows.push({
          mode: m[1],
          sha: m[2],
          stage: Number(m[3]),
          path: m[4]
        });
      }
      return rows;
    }
  };
}
function checkoutSide(side, paths) {
  return {
    argv: ["checkout", `--${side}`, "--", ...paths],
    absent: NONE2,
    parse: nothing
  };
}
function checkout(ref, opts = {}) {
  const argv = ["checkout"];
  if (opts.force)
    argv.push("--force");
  if (opts.branch !== undefined) {
    argv.push(opts.resetBranch ? "-B" : "-b", positional("checkout", "branch", opts.branch));
    if (opts.noTrack)
      argv.push("--no-track");
  }
  argv.push(positional("checkout", "ref", ref));
  return { argv, absent: NONE2, parse: nothing };
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/git-version.js
var VERSION_LINE = /^git version (\d+)\.(\d+)(?:\.(\d+))?\S*(?:\s.*)?$/;
function parseGitVersion(output) {
  const line = output.trim().split(/\r?\n/, 1)[0]?.trim() ?? "";
  const m = VERSION_LINE.exec(line);
  if (m === null)
    return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: m[3] === undefined ? 0 : Number(m[3]),
    text: line.slice("git version ".length)
  };
}
function compareGitVersions(a, b) {
  return a.major - b.major || a.minor - b.minor || a.patch - b.patch;
}
function formatGitVersion(v) {
  return `${v.major}.${v.minor}.${v.patch}`;
}
function versionVerb() {
  return {
    argv: ["--version"],
    absent: [],
    env: { LC_ALL: "C" },
    parse(r, ranArgv) {
      const version = parseGitVersion(r.stdout);
      if (version === null) {
        const first = r.stdout.trim().split(/\r?\n/, 1)[0] ?? "";
        const said = first === "" ? "nothing" : JSON.stringify(first);
        throw new CommandFailed(ranArgv, {
          ...r,
          stderr: r.stderr.trim() === "" ? `git --version printed ${said}, not a version` : r.stderr
        });
      }
      return version;
    }
  };
}
var PROBE_TIMEOUT_MS = 15000;
function probeCwd() {
  return tmpdir3();
}
function probeOptions(env, verb, timeoutMs) {
  return { cwd: probeCwd(), env: { ...env, ...verb.env }, timeoutMs };
}
function effective(env, name) {
  const merged = { ...process.env, ...env };
  if (process.platform !== "win32")
    return merged[name];
  let value;
  for (const [key, v] of Object.entries(merged))
    if (key.toUpperCase() === name)
      value = v;
  return value;
}
function pathKey(env) {
  const path = effective(env, "PATH") ?? "\x00unset";
  return process.platform === "win32" ? `${path}\x00${effective(env, "PATHEXT") ?? ""}` : path;
}
var known = new WeakMap;
var inFlight = new WeakMap;
function knownFor(runner, key) {
  return known.get(runner)?.get(key);
}
function remember(runner, key, version) {
  let byPath = known.get(runner);
  if (byPath === undefined)
    known.set(runner, byPath = new Map);
  byPath.set(key, version);
  return version;
}
function probeGitVersion(runner, call) {
  const key = pathKey(call.env);
  const cached = knownFor(runner, key);
  if (cached !== undefined)
    return cached;
  const verb = versionVerb();
  const timeoutMs = Math.min(call.timeoutMs ?? PROBE_TIMEOUT_MS, PROBE_TIMEOUT_MS);
  const result = runner.run(verb.argv, probeOptions(call.env, verb, timeoutMs));
  return remember(runner, key, gate(verb, result, call.report));
}
function pinnedGitVersion(value) {
  if (value === undefined)
    return;
  const text = value.trim();
  const version = parseGitVersion(text.startsWith("git version ") ? text : `git version ${text}`);
  if (version === null) {
    throw new RangeError(`gitVersion must be a git version such as '2.55.0'; got '${value}'`);
  }
  return version;
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/features.js
var GIT_FLOOR = Object.freeze({ major: 2, minor: 34, patch: 0 });
var release = (major, minor) => Object.freeze({ major, minor, patch: 0 });
var GIT_FEATURES = Object.freeze({
  "merge-tree --write-tree": { minimum: release(2, 38), usedBy: ["mergeTree"] },
  "merge-tree --merge-base": { minimum: release(2, 40), usedBy: ["mergeTree({ mergeBase })"] },
  "worktree list -z": {
    minimum: release(2, 36),
    usedBy: ["worktrees"],
    fallback: "newline-split `worktree list --porcelain`: a path with a newline breaks it, and a lock reason comes back C-quoted"
  }
});
function gitSupports(feature, have) {
  return compareGitVersions(have, GIT_FEATURES[feature].minimum) >= 0;
}
function formatMinimum(v) {
  return v.patch === 0 ? `${v.major}.${v.minor}` : formatGitVersion(v);
}
function unsupportedGitFailure(feature, needs, have, argv) {
  const want = formatMinimum(needs);
  return {
    kind: "unsupported-git",
    message: `${feature} needs git ${want} or later; found ${formatGitVersion(have)}.`,
    hint: `Upgrade git to ${want} or later from https://git-scm.com.`,
    detail: `git version ${have.text}`,
    argv,
    exitCode: null,
    unsupported: { feature, needs, have }
  };
}
function throwUnsupported(feature, needs, have, argv) {
  const failure = unsupportedGitFailure(feature, needs, have, argv);
  const thrown = new FailureError(failure);
  thrown.message = describeGitFailure(failure);
  throw thrown;
}
function versionedVerb(verb, have, prefix = []) {
  const feature = verb.needs;
  if (feature === undefined)
    return verb;
  const argv = [...prefix, ...verb.argv];
  if (compareGitVersions(have, GIT_FLOOR) < 0)
    throwUnsupported("typed-git", GIT_FLOOR, have, argv);
  if (gitSupports(feature, have))
    return verb;
  const spec = GIT_FEATURES[feature];
  if (spec.fallback !== undefined && verb.fallback !== undefined) {
    return versionedVerb(verb.fallback, have, prefix);
  }
  return throwUnsupported(feature, spec.minimum, have, argv);
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/outcome.js
function triedSync2(client) {
  return tryMethods(client, thrownGitFailure);
}
function fallbackFor(table, name) {
  const kind = table[name];
  if (kind === undefined) {
    throw new TypeError(`git.soft.${name} has no absence value; call it through git.try (or the plain verb) instead`);
  }
  return kind === "empty" ? [] : kind === "null" ? null : false;
}
function softSync2(client, table) {
  return methodFacade(client, (call, name) => {
    try {
      return call();
    } catch (error) {
      if (thrownGitFailure(error) !== null)
        return fallbackFor(table, name);
      throw error;
    }
  });
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/remote-url.js
function scpParts(url) {
  if (url.includes("://"))
    return null;
  const m = /^(?:([^@/:\\]+)@)?([^@/:\\]+):(.+)$/.exec(url);
  if (m === null)
    return null;
  const [, user, host, path] = m;
  if (user === undefined && /^[A-Za-z]$/.test(host))
    return null;
  return { host, path };
}
function parseRemoteUrl(url) {
  const trimmed = url.trim();
  if (/^file:/i.test(trimmed))
    return null;
  const scp = scpParts(trimmed);
  const uri = /^[a-z][a-z0-9+.-]*:\/\/(?:[^@/]+@)?([^/:]+)(?::(\d+))?\/(.+)$/i.exec(trimmed);
  if (scp === null && uri === null)
    return null;
  const host = scp?.host ?? uri[1];
  const port = uri !== null && /^https?:/i.test(trimmed) && uri[2] !== undefined ? Number(uri[2]) : null;
  const rest = scp?.path ?? uri[3];
  const path = rest.replace(/^\/+|\/+$/g, "").replace(/\.git$/, "");
  const parts = path.split("/").filter((p) => p !== "");
  if (parts.length < 2)
    return null;
  return { host, port, owner: parts[parts.length - 2], repo: parts[parts.length - 1] };
}

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/soft.js
var SOFT_TABLE = {
  showAtRev: "null",
  revParse: "null",
  resolveRef: "null",
  hasHistory: "false",
  headRef: "null",
  topLevel: "null",
  gitCommonDir: "null",
  gitDir: "null",
  symbolicRef: "null",
  mainCheckout: "null",
  currentBranch: "null",
  statusPorcelain: "empty",
  statusEntries: "empty",
  isDirty: "false",
  hasStagedChanges: "false",
  branches: "empty",
  branchExists: "false",
  worktrees: "empty",
  mergeBase: "null",
  logSubject: "null",
  configGet: "null",
  configGetAll: "empty",
  configGetBool: "null",
  objectExists: "false",
  lsRemote: "empty",
  lsFiles: "empty",
  lsFilesTagged: "empty",
  submodules: "empty",
  refs: "empty",
  forEachRef: "empty",
  diffNameOnly: "empty",
  diffNameStatus: "empty",
  logLines: "empty",
  lsTree: "empty",
  diffTree: "empty",
  diffTreeNumstat: "empty",
  grep: "empty",
  isAncestor: "false",
  cherry: "empty",
  remotes: "empty",
  remote: "empty",
  remoteGetUrl: "null",
  remoteGetUrls: "empty",
  remoteHead: "null",
  remoteOwnerRepo: "null",
  lsFilesUnmerged: "empty",
  checkIgnoreVerbose: "empty",
  checkAttr: "empty"
};

// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/sync.js
class Git {
  cwd;
  runner;
  bytesRunner;
  boundGitDir;
  workTree;
  env;
  gitVersionOption;
  pinnedVersion;
  tried;
  softened;
  constructor(cwd, opts = {}) {
    this.cwd = cwd;
    this.gitVersionOption = opts.gitVersion;
    this.pinnedVersion = pinnedGitVersion(opts.gitVersion);
    this.runner = opts.runner ?? spawnRunner("git", { absolutePathOnly: true });
    this.bytesRunner = bytesRunnerFor(opts, () => spawnRunnerBytes("git", { absolutePathOnly: true }));
    this.boundGitDir = opts.gitDir;
    this.workTree = opts.workTree;
    this.env = opts.env;
  }
  at(cwd) {
    return new Git(cwd, {
      runner: this.runner,
      bytesRunner: this.bytesRunner,
      gitDir: this.boundGitDir,
      workTree: this.workTree,
      env: this.env,
      gitVersion: this.gitVersionOption
    });
  }
  get try() {
    return this.tried ??= triedSync2(this);
  }
  get soft() {
    return this.softened ??= softSync2(this, SOFT_TABLE);
  }
  raw(argv, opts = {}) {
    return this.runner.run(this.argv(argv), this.runOpts(opts));
  }
  rawChecked(argv, opts = {}) {
    const verb = { argv, absent: [], parse: (r) => r };
    if (opts.input !== undefined)
      verb.input = opts.input;
    return this.exec(verb, opts);
  }
  rawBytes(argv, opts = {}) {
    return this.bytes().run(this.argv(argv), this.runOpts(opts));
  }
  rawBytesChecked(argv, opts = {}) {
    const ran = this.argv(argv);
    return gateBytes(this.bytes().run(ran, this.runOpts(opts)), ran);
  }
  catFileBatch(names, opts = {}) {
    const all = new Map;
    for (const chunk of this.catFileBatchChunks(names, opts)) {
      for (const [name, entry] of chunk)
        all.set(name, entry);
    }
    return inOrder(names, all);
  }
  *catFileBatchChunks(names, opts = {}) {
    const { maxBytes, chunkBytes, ...call } = opts;
    const plan = planCatFileBatch(names, { maxBytes, chunkBytes });
    let step = plan.next();
    while (step.done !== true) {
      if (step.value.type === "chunk") {
        yield step.value.entries;
        step = plan.next();
      } else {
        const { argv, input, maxOutputBytes } = step.value;
        const run = { ...call, input, maxOutputBytes: call.maxOutputBytes ?? maxOutputBytes };
        step = plan.next(this.rawBytesChecked(argv, run).stdout);
      }
    }
  }
  bytes() {
    if (this.bytesRunner === undefined) {
      throw new UnsupportedRequest("rawBytes", "Git with a runner and no bytesRunner");
    }
    return this.bytesRunner;
  }
  argv(argv) {
    const prefix = repoPrefix(this.boundGitDir, this.workTree);
    return prefix.length === 0 ? argv : [...prefix, ...argv];
  }
  runOpts(opts) {
    const run = { cwd: this.cwd };
    if (opts.timeoutMs !== undefined)
      run.timeoutMs = opts.timeoutMs;
    if (opts.maxOutputBytes !== undefined)
      run.maxOutputBytes = opts.maxOutputBytes;
    const env = mergeEnv(this.env, opts.env);
    if (env !== undefined)
      run.env = env;
    if (opts.input !== undefined)
      run.input = opts.input;
    return run;
  }
  exec(gated, opts = {}) {
    const run = this.runOpts(opts);
    let verb = gated;
    if (gated.needs !== undefined) {
      const prefix = repoPrefix(this.boundGitDir, this.workTree);
      const have = this.pinnedVersion ?? probeGitVersion(this.runner, {
        env: run.env,
        timeoutMs: run.timeoutMs,
        report: [...prefix, ...gated.argv]
      });
      verb = versionedVerb(gated, have, prefix);
    }
    if (verb.input !== undefined)
      run.input = verb.input;
    if (verb.env !== undefined)
      run.env = { ...run.env, ...verb.env };
    const argv = this.argv(verb.argv);
    return gate(verb, this.runner.run(argv, run), argv);
  }
  version(opts = {}) {
    if (this.pinnedVersion !== undefined)
      return this.pinnedVersion;
    const run = this.runOpts(opts);
    return probeGitVersion(this.runner, {
      env: run.env,
      timeoutMs: run.timeoutMs,
      report: ["--version"]
    });
  }
  showAtRev(rev, relPath, opts = {}) {
    return this.exec(showAtRev(rev, relPath), opts);
  }
  showAtRevChecked(rev, relPath, opts = {}) {
    return this.exec(showAtRevChecked(rev, relPath), opts);
  }
  revParse(...args) {
    const [argv, opts] = splitTrailingOptions(args);
    return this.exec(revParse(...argv), opts);
  }
  resolveRef(ref, opts = {}) {
    return this.exec(resolveRef(ref), opts);
  }
  hasHistory(opts = {}) {
    return this.resolveRef("HEAD", opts) !== null;
  }
  headRef(opts = {}) {
    return this.exec(headRef(), opts);
  }
  topLevel(opts = {}) {
    return this.exec(topLevel(), opts);
  }
  gitCommonDir(opts = {}) {
    return this.exec(gitCommonDir(), opts);
  }
  gitDir(opts = {}) {
    return this.exec(gitDir(), opts);
  }
  symbolicRef(ref, opts = {}) {
    return this.exec(symbolicRef(ref), opts);
  }
  mainCheckout(opts = {}) {
    const common = this.gitCommonDir(opts);
    if (common === null)
      return null;
    if (basename2(common) === ".git")
      return dirname2(common);
    const configured = this.configGet("core.worktree", opts);
    if (configured !== null)
      return resolve4(common, configured);
    if (this.gitDir(opts) === common)
      return this.topLevel(opts);
    const main = this.worktrees(opts)[0];
    return main === undefined || main.bare ? null : main.path;
  }
  currentBranch(opts = {}) {
    return this.exec(currentBranch(), opts);
  }
  statusPorcelain(opts = {}) {
    return this.exec(statusPorcelain(opts), opts);
  }
  statusEntries(opts = {}) {
    return this.exec(statusEntries(opts), opts);
  }
  hasStagedChanges(opts = {}) {
    return this.exec(hasStagedChanges(), opts);
  }
  isDirty(opts = {}) {
    return this.statusPorcelain(opts).length > 0;
  }
  branches(pattern, opts = {}) {
    return this.exec(branches(pattern), opts);
  }
  branchExists(name, opts = {}) {
    return this.branches(name, opts).includes(name);
  }
  worktrees(opts = {}) {
    return this.exec(worktrees(), opts);
  }
  mergeBase(a, b, opts = {}) {
    return this.exec(mergeBase2(a, b), opts);
  }
  logSubject(ref, opts = {}) {
    return this.exec(logSubject(ref), opts);
  }
  configGet(key, opts = {}) {
    return this.exec(configGet(key, opts), opts);
  }
  configGetAll(key, opts = {}) {
    return this.exec(configGetAll(key, opts), opts);
  }
  configGetBool(key, opts = {}) {
    return this.exec(configGetBool(key, opts), opts);
  }
  objectExists(rev, opts = {}) {
    return this.exec(objectExists(rev), opts);
  }
  lsRemote(remote, pattern, opts = {}) {
    return this.exec(lsRemote(remote, pattern, opts), opts);
  }
  checkIgnore(relPaths, opts = {}) {
    if (relPaths.length === 0)
      return new Set;
    return this.exec(checkIgnore(relPaths), opts);
  }
  checkIgnoreVerbose(relPaths, opts = {}) {
    if (relPaths.length === 0)
      return [];
    return this.exec(checkIgnoreVerbose(relPaths), opts);
  }
  checkAttr(attrs, relPaths, opts = {}) {
    if (attrs.length === 0 || relPaths.length === 0)
      return [];
    return this.exec(checkAttr(attrs, relPaths), opts);
  }
  lsFiles(opts = {}) {
    return this.exec(lsFiles(opts), opts);
  }
  lsFilesTagged(opts = {}) {
    return this.exec(lsFilesTagged(), opts);
  }
  submodules(opts = {}) {
    return this.exec(submodules(), opts);
  }
  diffText(rev, opts = {}) {
    return this.exec(diffText(rev, opts), opts);
  }
  diffAddedFile(relPath, opts = {}) {
    return this.exec(diffAddedFile(relPath, opts), opts);
  }
  forEachRef(pattern, opts = {}) {
    return this.exec(forEachRef(pattern, opts), opts);
  }
  refs(pattern, opts = {}) {
    return parseRefRows(this.forEachRef(pattern, opts));
  }
  diffNameOnly(opts = {}) {
    return this.exec(diffNameOnly(opts), opts);
  }
  diffStat(opts = {}) {
    return this.exec(diffStat(opts), opts);
  }
  diffCheck(opts = {}) {
    return this.exec(diffCheck(opts), opts);
  }
  diffNameStatus(opts = {}) {
    return this.exec(diffNameStatus(opts), opts);
  }
  log(opts = {}) {
    return this.exec(log(opts), opts);
  }
  logLines(opts = {}) {
    return splitLines2(this.log(opts));
  }
  lsTree(rev, opts = {}) {
    return this.exec(lsTree(rev, opts), opts);
  }
  diffTree(rev, opts = {}) {
    return this.exec(diffTree(rev, opts), opts);
  }
  diffTreeNumstat(rev, opts = {}) {
    return this.exec(diffTreeNumstat(rev, opts), opts);
  }
  grep(pattern, opts = {}) {
    return this.exec(grep(pattern, opts), opts);
  }
  isAncestor(a, b, opts = {}) {
    return this.exec(isAncestor(a, b), opts);
  }
  aheadBehind(base, tip, opts = {}) {
    return this.exec(aheadBehind(base, tip), opts);
  }
  cherry(upstream, head, opts = {}) {
    return this.exec(cherry(upstream, head), opts);
  }
  commitTree(tree, commitOpts, opts = {}) {
    return this.exec(commitTree(tree, commitOpts), opts);
  }
  hashObject(content, opts = {}) {
    return this.exec(hashObject(content, opts), opts);
  }
  mktree(entries, opts = {}) {
    return this.exec(mktree(entries), opts);
  }
  readTree(rev, opts = {}) {
    this.exec(readTree(rev), opts);
  }
  writeTree(opts = {}) {
    return this.exec(writeTree(), opts);
  }
  remotes(opts = {}) {
    return this.exec(remote(), opts);
  }
  remote(opts = {}) {
    return this.remotes(opts);
  }
  remoteGetUrl(name, opts = {}) {
    return this.exec(remoteGetUrl(name, opts), opts);
  }
  remoteGetUrls(name, opts = {}) {
    return this.exec(remoteGetUrls(name, opts), opts);
  }
  remoteHead(remote, opts = {}) {
    return this.exec(remoteHead(remote), opts);
  }
  remoteOwnerRepo(remote = "origin", opts = {}) {
    const url = this.remoteGetUrl(remote, opts);
    return url === null ? null : parseRemoteUrl(url);
  }
  fetch(remote, refspec, opts = {}) {
    this.exec(fetch(remote, refspec, opts), opts);
  }
  fetchMany(remotes, opts = {}) {
    this.exec(fetchMany(remotes, opts), opts);
  }
  add(paths, opts = {}) {
    this.exec(add(paths, opts), opts);
  }
  commit(opts) {
    this.exec(commit(opts), opts);
  }
  configSet(key, value, opts = {}) {
    this.exec(configSet(key, value, opts), opts);
  }
  init(path, opts = {}) {
    this.exec(init(path, opts), opts);
  }
  clone(url, dest, opts = {}) {
    this.exec(clone2(url, dest, opts), opts);
  }
  push(remote, refspec, opts = {}) {
    return this.exec(push(remote, refspec, opts), opts);
  }
  clean(opts = {}) {
    this.exec(clean(opts), opts);
  }
  resetHard(rev, opts = {}) {
    this.exec(resetHard(rev), opts);
  }
  deleteBranch(name, opts = {}) {
    this.exec(deleteBranch(name, opts), opts);
  }
  configRemoveSection(name, opts = {}) {
    return this.exec(configRemoveSection(name), opts);
  }
  deleteRef(ref, opts) {
    this.exec(deleteRef(ref, opts), opts);
  }
  updateRef(ref, sha, opts) {
    this.exec(updateRef(ref, sha, opts), opts);
  }
  worktreeAdd(path, opts = {}) {
    this.exec(worktreeAdd(path, opts), opts);
  }
  worktreeRemove(path, opts = {}) {
    this.exec(worktreeRemove(path, opts), opts);
  }
  worktreeMove(from, to, opts = {}) {
    this.exec(worktreeMove(from, to, opts), opts);
  }
  worktreeUnlock(path, opts = {}) {
    this.exec(worktreeUnlock(path), opts);
  }
  worktreePrune(opts = {}) {
    this.exec(worktreePrune(), opts);
  }
  submoduleUpdate(opts = {}) {
    this.exec(submoduleUpdate(), opts);
  }
  remoteAdd(name, url, opts = {}) {
    this.exec(remoteAdd(name, url), opts);
  }
  remoteSetHead(remote, opts) {
    this.exec(remoteSetHead(remote, opts), opts);
  }
  remoteSetBranches(remote, branches, opts = {}) {
    this.exec(remoteSetBranches(remote, branches, opts), opts);
  }
  gc(opts = {}) {
    this.exec(gc(opts), opts);
  }
  merge(ref, opts = {}) {
    return this.exec(merge2(ref, opts), opts);
  }
  mergeAbort(opts = {}) {
    this.exec(mergeAbort(), opts);
  }
  rebase(onto, opts = {}) {
    return this.exec(rebase(onto, opts), opts);
  }
  rebaseAbort(opts = {}) {
    this.exec(rebaseAbort(), opts);
  }
  rebaseContinue(opts = {}) {
    return this.exec(rebaseContinue(), opts);
  }
  mergeTree(ours, theirs, opts = {}) {
    return this.exec(mergeTree(ours, theirs, opts), opts);
  }
  lsFilesUnmerged(opts = {}) {
    return this.exec(lsFilesUnmerged(), opts);
  }
  checkoutSide(side, paths, opts = {}) {
    if (paths.length === 0)
      return;
    this.exec(checkoutSide(side, paths), opts);
  }
  checkout(ref, opts = {}) {
    this.exec(checkout(ref, opts), opts);
  }
}
// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/git-url.js
var import_hosted_git_info = __toESM(require_lib(), 1);
function parseGitUrl(ref) {
  const info = import_hosted_git_info.default.fromUrl(ref);
  if (info === undefined)
    return null;
  return {
    type: info.type,
    domain: info.domain,
    user: info.user,
    project: info.project,
    committish: info.committish === "" ? null : info.committish
  };
}
function parseRemoteRepo(url) {
  const info = parseGitUrl(url);
  if (info !== null && info.user && info.project) {
    return { host: canonicalHost(info.domain), owner: info.user, repo: info.project };
  }
  const remote = parseRemoteUrl(url);
  if (remote === null)
    return null;
  return { host: canonicalHost(remote.host), owner: remote.owner, repo: remote.repo };
}
var GITHUB_ALIASES = new Set(["ssh.github.com", "www.github.com"]);
function canonicalHost(host) {
  const lower = host.toLowerCase();
  return GITHUB_ALIASES.has(lower) ? "github.com" : lower;
}
// ../../../../@osdlc+typed-git@0.23.0+e154a6929a67600d/node_modules/@osdlc/typed-git/dist/checkout-root.js
import { existsSync as existsSync2, readdirSync, statSync as statSync3 } from "node:fs";
import { dirname as dirname3, resolve as resolve5 } from "node:path";
function isDir(p) {
  try {
    return statSync3(p).isDirectory();
  } catch {
    return false;
  }
}
function checkoutRoot(path) {
  let dir = resolve5(path);
  if (!isDir(dir))
    dir = dirname3(dir);
  for (;; ) {
    if (existsSync2(resolve5(dir, ".git")))
      return dir;
    const parent = dirname3(dir);
    if (parent === dir)
      return null;
    dir = parent;
  }
}
// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/repo.js
function parseOwnerRepo(remoteUrl) {
  const remote = parseRemoteRepo(remoteUrl);
  return remote === null ? null : { owner: remote.owner, repo: remote.repo };
}
function ownerRepoSlug(r) {
  return `${r.owner}/${r.repo}`;
}
function parsePrUrl(url) {
  const m = /^(?:(https?:)\/\/)?([a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::\d+)?)\/([^/\s]+)\/([^/\s]+)\/pull\/(\d+)(?:[/?#].*)?$/i.exec(url.trim());
  if (m === null)
    return null;
  const host = m[2].toLowerCase();
  if (m[1] === undefined && !host.includes("."))
    return null;
  const number = Number(m[5]);
  if (!Number.isSafeInteger(number) || number <= 0)
    return null;
  return {
    hostname: host === "www.github.com" ? "github.com" : host,
    owner: m[3],
    repo: m[4].replace(/\.git$/, ""),
    number
  };
}
function parsePrRef(input) {
  const text = input.trim();
  const digits = /^(#?)(\d+)$/.exec(text);
  if (digits !== null) {
    const number = Number(digits[2]);
    if (Number.isSafeInteger(number) && number > 0) {
      return { kind: "number", number, repo: null, orBranch: digits[1] === "" ? text : null };
    }
  }
  const qualified = /^([^/\s#]+)\/([^/\s#]+)#(\d+)$/.exec(text);
  if (qualified !== null) {
    const number = Number(qualified[3]);
    if (!Number.isSafeInteger(number) || number <= 0)
      return null;
    if (!isRepoSlug(`${qualified[1]}/${qualified[2]}`))
      return null;
    return {
      kind: "number",
      number,
      repo: { owner: qualified[1], repo: qualified[2] },
      orBranch: null
    };
  }
  const url = parsePrUrl(text);
  if (url !== null)
    return { kind: "url", url: text, ...url };
  return isBranchName(text) ? { kind: "branch", name: text } : null;
}
function isRepoSlug(text) {
  return /^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9_.][A-Za-z0-9_.-]*$/.test(text);
}
function isBranchName(name) {
  if (name === "" || name === "@" || name.startsWith("-") || name.startsWith("/"))
    return false;
  if (name.endsWith("/") || name.endsWith("."))
    return false;
  if (/[\x00-\x20\x7f~^:?*[\\]/.test(name))
    return false;
  if (name.includes("..") || name.includes("@{") || name.includes("//"))
    return false;
  return name.split("/").every((part) => !part.startsWith(".") && !part.endsWith(".lock"));
}

// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/verbs.js
function noSuch(thing) {
  return (r) => isAbsent(thing, `${r.stderr}
${r.stdout}`);
}
var HOSTNAME = /^[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?(?::\d+)?$/;
function hostOf(target) {
  return target?.hostname === "" ? undefined : target?.hostname;
}
function checkTarget(target) {
  if (target?.repo !== undefined && !isRepoSlug(target.repo)) {
    throw new RangeError(`repo must be owner/name, got ${JSON.stringify(target.repo)}`);
  }
  const hostname = hostOf(target);
  if (hostname !== undefined && !HOSTNAME.test(hostname)) {
    throw new RangeError(`hostname must be a bare host, got ${JSON.stringify(hostname)}`);
  }
}
function requireRepo(client, opts) {
  if (typeof opts !== "object" || opts === null || opts.repo === undefined) {
    throw new TypeError(`new ${client}(options) needs options.repo; pass a directory, as new ${client}(cwd, options), for a clone`);
  }
}
function qualifiedRepo(target, repo) {
  checkTarget(target);
  if (repo !== undefined)
    checkTarget({ repo });
  const slug = repo ?? target?.repo;
  if (slug === undefined)
    return;
  const hostname = hostOf(target);
  return hostname === undefined ? slug : `${hostname}/${slug}`;
}
function repoArgs(target, repo) {
  const qualified = qualifiedRepo(target, repo);
  return qualified === undefined ? [] : ["--repo", qualified];
}
function hostArgs(target) {
  checkTarget(target);
  const hostname = hostOf(target);
  return hostname === undefined ? [] : ["--hostname", hostname];
}
var NO_COLOUR_ENV = {
  NO_COLOR: "1",
  CLICOLOR_FORCE: undefined,
  GH_FORCE_TTY: undefined
};
function hostEnv(target) {
  checkTarget(target);
  const hostname = hostOf(target);
  return hostname === undefined ? undefined : { GH_HOST: hostname };
}
function fillRepo(endpoint, target) {
  checkTarget(target);
  if (target?.repo === undefined)
    return endpoint;
  const [owner, name] = target.repo.split("/");
  return endpoint.replaceAll("{owner}", owner).replaceAll("{repo}", name);
}
var PR_REF_FIELDS = ["number", "state", "headRefName", "url"];
var PR_LIST_FIELDS = [
  "number",
  "state",
  "title",
  "url",
  "isDraft",
  "baseRefName",
  "headRefName",
  "headRefOid",
  "isCrossRepository",
  "mergeable",
  "mergeStateStatus",
  "reviewDecision",
  "author",
  "labels",
  "mergedAt",
  "createdAt",
  "updatedAt"
];
var PR_VIEW_FIELDS = [
  ...PR_LIST_FIELDS,
  "body",
  "comments",
  "reviews",
  "statusCheckRollup"
];
function oneOrNull(r) {
  if (r.exitCode !== 0)
    return null;
  let data;
  try {
    data = JSON.parse(r.stdout);
  } catch {
    return null;
  }
  return parsePullRequest(data);
}
function manyOrNull(r) {
  return rowsOrNull(r, (item) => parsePullRequest(item));
}
function checkLimit(limit) {
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw new RangeError(`limit must be a positive integer, got ${limit}`);
  }
}
var SEARCH_RESULT_CAP = 1000;
function limited(rows, limit, cap) {
  if (rows === null)
    return null;
  const truncated = rows.length > limit || cap !== undefined && rows.length >= cap;
  return { rows: rows.slice(0, limit), truncated };
}
function nothing2() {}
function manyLabelsOrNull(r) {
  if (r.exitCode !== 0)
    return null;
  let data;
  try {
    data = JSON.parse(r.stdout || "[]");
  } catch {
    return null;
  }
  if (!Array.isArray(data))
    return null;
  return parseLabels(data);
}
var ISSUE_FIELDS = "number,title,body,labels,state";
function parseIssueRow(data) {
  if (data === null || typeof data !== "object")
    return null;
  const rec = data;
  const number = rec["number"];
  if (typeof number !== "number")
    return null;
  return {
    number,
    title: typeof rec["title"] === "string" ? rec["title"] : "",
    body: typeof rec["body"] === "string" ? rec["body"] : "",
    labels: parseLabels(rec["labels"]),
    state: typeof rec["state"] === "string" ? rec["state"] : ""
  };
}
function oneIssueOrNull(r) {
  if (r.exitCode !== 0)
    return null;
  let data;
  try {
    data = JSON.parse(r.stdout);
  } catch {
    return null;
  }
  return parseIssueRow(data);
}
function manyIssuesOrNull(r) {
  return rowsOrNull(r, parseIssueRow);
}
function prList(opts = {}, target) {
  const limit = opts.limit ?? 100;
  checkLimit(limit);
  const { head, headPrefix } = opts;
  if (headPrefix !== undefined) {
    if (head !== undefined)
      throw new RangeError("prList: pass head or headPrefix, not both");
    if (limit > 999) {
      throw new RangeError(`prList: headPrefix goes through GitHub search, which returns at most 1000 results; limit ${limit} is over 999`);
    }
    if (headPrefix === "" || /[\s"()]/.test(headPrefix)) {
      throw new RangeError(`prList: headPrefix must be a non-empty branch prefix, got ${JSON.stringify(headPrefix)}`);
    }
  }
  const argv = ["pr", "list", "--state", opts.state ?? "open", ...repoArgs(target, opts.repo)];
  if (opts.base !== undefined)
    argv.push("--base", opts.base);
  if (head !== undefined)
    argv.push("--head", head);
  const own = opts.search?.trim();
  const search = headPrefix === undefined ? opts.search : own === undefined || own === "" ? `head:${headPrefix}` : `head:${headPrefix} (${own})`;
  if (search !== undefined)
    argv.push("--search", search);
  if (opts.author !== undefined)
    argv.push("--author", opts.author);
  const filtered = head !== undefined || headPrefix !== undefined;
  const asked = withFields(opts.fields ?? PR_LIST_FIELDS, [
    "number",
    ...filtered ? ["headRefName"] : []
  ]);
  argv.push("--json", asked.join(","));
  argv.push("--limit", String(limit + 1));
  const keep = (name) => head !== undefined ? name === head : headPrefix === undefined || name.startsWith(headPrefix);
  return {
    argv,
    checked: false,
    readOnly: true,
    parse(r) {
      const result = limited(manyOrNull(r), limit, (search ?? "") !== "" || opts.author !== undefined ? SEARCH_RESULT_CAP : undefined);
      if (result === null || !filtered)
        return result;
      return { ...result, rows: result.rows.filter((pr) => keep(pr.headRefName)) };
    }
  };
}
function withFields(fields, required) {
  return [...new Set([...required.filter((f) => !fields.includes(f)), ...fields])];
}
function notAFlag(what, value) {
  const message = (v) => `${what} must not start with "-", got ${JSON.stringify(v)}`;
  notAnOption(value, (v) => new RangeError(message(v)));
}
function prView(ref, fields = PR_VIEW_FIELDS, target) {
  if (typeof ref === "string")
    notAFlag("prView ref", ref);
  const asked = withFields(fields, ["number"]);
  const isUrl = typeof ref === "string" && parsePrUrl(ref) !== null;
  const selector = typeof ref === "string" && isUrl && !/^https?:\/\//i.test(ref.trim()) ? `https://${ref.trim()}` : String(ref);
  return {
    argv: ["pr", "view", selector, ...isUrl ? [] : repoArgs(target), "--json", asked.join(",")],
    checked: false,
    readOnly: true,
    absent: noSuch("pr"),
    parse: oneOrNull
  };
}
function prBody(number, target) {
  return {
    argv: ["pr", "view", String(number), ...repoArgs(target), "--json", "body", "-q", ".body"],
    checked: false,
    readOnly: true,
    parse: (r) => r.exitCode === 0 ? r.stdout.replace(/[\r\n]+$/, "") : null
  };
}
function api2(endpoint, opts = {}, target) {
  notAFlag("api endpoint", endpoint);
  const conditional = opts.etag !== undefined && opts.etag !== null && opts.etag !== "";
  const withHeaders = conditional || opts.includeHeaders === true;
  const paginate = opts.paginate === true;
  if (paginate && withHeaders) {
    throw new RangeError("api: paginate cannot be combined with etag or includeHeaders");
  }
  const argv = ["api", ...hostArgs(target)];
  if (withHeaders)
    argv.push("-i");
  if (conditional)
    argv.push("-H", `If-None-Match: ${opts.etag}`);
  if (paginate)
    argv.push("--paginate", "--slurp");
  argv.push(fillRepo(endpoint, target));
  return {
    argv,
    checked: false,
    readOnly: true,
    probe: true,
    parse(r) {
      const response = parseApi(r, withHeaders);
      return paginate ? { ...response, body: flattenPages(response.body) } : response;
    }
  };
}
function flattenPages(body) {
  if (!Array.isArray(body) || !body.every(Array.isArray))
    return body;
  return body.flat();
}
function fromTarget(part) {
  if (part !== "owner" && part !== "repo") {
    throw new RangeError(`fromTarget: expected 'owner' or 'repo', got ${JSON.stringify(part)}`);
  }
  return Object.freeze({ fromTarget: part });
}
function readGraphqlError(entry) {
  if (typeof entry === "string")
    return { message: entry, type: null, path: [] };
  if (entry === null || typeof entry !== "object")
    return { message: "", type: null, path: [] };
  const rec = entry;
  const path = rec["path"];
  const wellFormed = Array.isArray(path) && path.every((p) => typeof p === "string" || typeof p === "number");
  return {
    message: typeof rec["message"] === "string" ? rec["message"] : "",
    type: typeof rec["type"] === "string" ? rec["type"] : null,
    path: wellFormed ? path : []
  };
}
function readGraphqlErrors(errors) {
  if (errors === undefined || errors === null)
    return [];
  return Array.isArray(errors) ? errors.map(readGraphqlError) : [readGraphqlError(errors)];
}
function mentionsNextPage(value) {
  if (Array.isArray(value))
    return value.some(mentionsNextPage);
  if (value === null || typeof value !== "object")
    return false;
  const rec = value;
  if (rec["hasNextPage"] === true)
    return true;
  return Object.values(rec).some(mentionsNextPage);
}
function readPartialPages(r, paginate) {
  let body;
  try {
    body = JSON.parse(r.stdout);
  } catch {
    return null;
  }
  const pages = paginate ? body : [body];
  if (!Array.isArray(pages))
    return null;
  const out = [];
  for (const page of pages) {
    if (page === null || typeof page !== "object")
      return null;
    const rec = page;
    if (rec["data"] === null || typeof rec["data"] !== "object")
      return null;
    out.push({ data: rec["data"], errors: readGraphqlErrors(rec["errors"]) });
  }
  if (r.exitCode !== 0) {
    const last = out.at(-1);
    if (last === undefined || last.errors.length === 0)
      return null;
    if (paginate && mentionsNextPage(last.data))
      return null;
  }
  return out;
}
function writesOrStreams(document) {
  const code = document.replace(/"""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|#[^\n]*/g, " ");
  let depth = 0;
  for (const token of code.matchAll(/[{}()]|[_A-Za-z][_0-9A-Za-z]*/g)) {
    const t = token[0];
    if (t === "{" || t === "(")
      depth += 1;
    else if (t === "}" || t === ")")
      depth = Math.max(0, depth - 1);
    else if (depth === 0 && (t === "mutation" || t === "subscription"))
      return true;
  }
  return false;
}
function graphql(query, variables = {}, opts = {}, target) {
  checkTarget(target);
  if (writesOrStreams(query)) {
    throw new RangeError("graphql: only queries are allowed; send a mutation through raw");
  }
  const paginate = opts.paginate === true;
  if (paginate && !query.includes("$endCursor")) {
    throw new RangeError("graphql: paginate needs a query that takes $endCursor");
  }
  const argv = ["api", "graphql", ...hostArgs(target)];
  if (paginate)
    argv.push("--paginate", "--slurp");
  const [owner, name] = target?.repo?.split("/") ?? [];
  for (const [key, value] of Object.entries(variables)) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || key === "query" || key === "operationName") {
      throw new RangeError(`graphql: bad variable name ${JSON.stringify(key)}`);
    }
    if (typeof value === "object" && value !== null) {
      const part = value.fromTarget;
      if (part !== "owner" && part !== "repo") {
        throw new RangeError(`graphql: variable ${key} is not a fromTarget marker`);
      }
      const filled = part === "owner" ? owner : name;
      if (filled !== undefined)
        argv.push("-f", `${key}=${filled}`);
      else
        argv.push("-F", `${key}={${part}}`);
    } else if (typeof value === "string") {
      argv.push("-f", `${key}=${value}`);
    } else {
      argv.push("-F", `${key}=${value === null ? "null" : String(value)}`);
    }
  }
  argv.push("-f", `query=${query}`);
  if (opts.partial === true) {
    const read = new WeakMap;
    const pagesOf = (r) => {
      if (!read.has(r))
        read.set(r, readPartialPages(r, paginate));
      return read.get(r) ?? null;
    };
    return {
      argv,
      checked: false,
      readOnly: true,
      absent: (r) => pagesOf(r) !== null,
      parse: pagesOf
    };
  }
  return {
    argv,
    checked: false,
    readOnly: true,
    parse(r) {
      if (r.exitCode !== 0)
        return null;
      let data;
      try {
        data = JSON.parse(r.stdout);
      } catch {
        return null;
      }
      const pages = paginate ? data : [data];
      if (!Array.isArray(pages))
        return null;
      const out = [];
      for (const page of pages) {
        if (page === null || typeof page !== "object")
          return null;
        const rec = page;
        if (Array.isArray(rec["errors"]) && rec["errors"].length > 0)
          return null;
        if (rec["data"] === null || typeof rec["data"] !== "object")
          return null;
        out.push(rec["data"]);
      }
      return out;
    }
  };
}
function takeHeaderBlock(text) {
  const crlf = text.indexOf(`\r
\r
`);
  const lf = text.indexOf(`

`);
  const useCrlf = crlf >= 0 && (lf < 0 || crlf < lf);
  const sepIdx = useCrlf ? crlf : lf;
  if (sepIdx < 0)
    return { block: text, rest: "" };
  return { block: text.slice(0, sepIdx), rest: text.slice(sepIdx + (useCrlf ? 4 : 2)) };
}
var STATUS_LINE = /^HTTP\/[\d.]+\s+\d{3}/i;
function parseApi(r, withHeaders) {
  let status = r.exitCode === 0 ? 200 : 0;
  let etag = null;
  let bodyText = r.stdout;
  if (withHeaders) {
    let { block: headerBlock, rest } = takeHeaderBlock(r.stdout);
    while (STATUS_LINE.test(rest))
      ({ block: headerBlock, rest } = takeHeaderBlock(rest));
    bodyText = rest.replace(/^[\r\n]+/, "");
    const statusMatch = headerBlock.match(/HTTP\/[\d.]+\s+(\d{3})/i);
    if (statusMatch)
      status = Number(statusMatch[1]);
    const etagMatch = headerBlock.match(/^etag:\s*(.+)$/im);
    if (etagMatch)
      etag = etagMatch[1].trim();
  }
  let body = null;
  let malformed = false;
  if (bodyText.trim() !== "") {
    try {
      body = JSON.parse(bodyText);
    } catch {
      malformed = true;
    }
  }
  const ok = r.exitCode === 0 && status >= 200 && status < 400;
  const rawMessage = body !== null && typeof body === "object" && !Array.isArray(body) ? body["message"] : undefined;
  return {
    ok,
    status,
    etag,
    body,
    message: typeof rawMessage === "string" ? rawMessage : null,
    malformed,
    stderr: r.stderr.trim(),
    ...r.error === undefined ? {} : { error: r.error }
  };
}
function installed() {
  return {
    argv: ["--version"],
    checked: false,
    readOnly: true,
    probe: true,
    parse: (r) => r.exitCode === 0
  };
}
function authStatus(target) {
  return {
    argv: ["auth", "status", ...hostArgs(target)],
    checked: false,
    readOnly: true,
    probe: true,
    parse: (r) => ({ ok: r.exitCode === 0, detail: stderrOrError(r) || r.stdout.trim() })
  };
}
function labelList(opts = {}, target) {
  const limit = opts.limit ?? 1000;
  checkLimit(limit);
  return {
    argv: [
      "label",
      "list",
      ...repoArgs(target),
      "--json",
      "name,color,description",
      "--limit",
      String(limit + 1)
    ],
    checked: false,
    readOnly: true,
    parse: (r) => limited(manyLabelsOrNull(r), limit)
  };
}
function issueList(opts = {}, target) {
  const limit = opts.limit ?? 200;
  checkLimit(limit);
  const argv = ["issue", "list", ...repoArgs(target)];
  if (opts.label !== undefined)
    argv.push("--label", opts.label);
  argv.push("--json", ISSUE_FIELDS, "--limit", String(limit + 1));
  const cap = opts.label === undefined ? undefined : SEARCH_RESULT_CAP;
  return {
    argv,
    checked: false,
    readOnly: true,
    parse: (r) => limited(manyIssuesOrNull(r), limit, cap)
  };
}
function issueView(number, target) {
  return {
    argv: ["issue", "view", String(number), ...repoArgs(target), "--json", ISSUE_FIELDS],
    checked: false,
    readOnly: true,
    absent: noSuch("issue"),
    parse: oneIssueOrNull
  };
}
var REPO_FIELDS = [
  "nameWithOwner",
  "description",
  "defaultBranchRef",
  "visibility",
  "isArchived",
  "url"
];
var SEARCH_PR_FIELDS = [
  "number",
  "title",
  "state",
  "url",
  "isDraft",
  "repository",
  "author",
  "labels",
  "createdAt",
  "updatedAt",
  "closedAt"
];
function rowsOrNull(r, parse) {
  if (r.exitCode !== 0)
    return null;
  let data;
  try {
    data = JSON.parse(r.stdout || "[]");
  } catch {
    return null;
  }
  if (!Array.isArray(data))
    return null;
  return data.map(parse).filter((row) => row !== null);
}
function repoList(owner, opts = {}, target) {
  notAFlag("repoList owner", owner);
  const limit = opts.limit ?? 100;
  checkLimit(limit);
  const argv = ["repo", "list", owner];
  if (opts.archived === true)
    argv.push("--archived");
  if (opts.archived === false)
    argv.push("--no-archived");
  if (opts.visibility !== undefined)
    argv.push("--visibility", opts.visibility);
  argv.push("--json", withFields(opts.fields ?? REPO_FIELDS, ["nameWithOwner"]).join(","));
  argv.push("--limit", String(limit + 1));
  return {
    argv,
    checked: false,
    readOnly: true,
    env: hostEnv(target),
    parse: (r) => limited(rowsOrNull(r, parseRepository), limit)
  };
}
function repoView(repo, fields = REPO_FIELDS, target) {
  const qualified = qualifiedRepo(target, repo);
  const argv = ["repo", "view"];
  if (qualified !== undefined)
    argv.push(qualified);
  argv.push("--json", withFields(fields, ["nameWithOwner"]).join(","));
  return {
    argv,
    checked: false,
    readOnly: true,
    absent: noSuch("repo"),
    parse(r) {
      if (r.exitCode !== 0)
        return null;
      try {
        return parseRepository(JSON.parse(r.stdout));
      } catch {
        return null;
      }
    }
  };
}
function searchPrs(query, opts = {}, target) {
  const limit = opts.limit ?? 100;
  checkLimit(limit);
  const argv = ["search", "prs"];
  if (opts.owner !== undefined) {
    notAFlag("searchPrs owner", opts.owner);
    argv.push("--owner", opts.owner);
  }
  if (opts.repo !== undefined) {
    checkTarget({ repo: opts.repo });
    argv.push("--repo", opts.repo);
  }
  if (opts.state === "merged")
    argv.push("--merged");
  else if (opts.state !== undefined)
    argv.push("--state", opts.state);
  argv.push("--json", withFields(opts.fields ?? SEARCH_PR_FIELDS, ["number"]).join(","));
  argv.push("--limit", String(Math.min(limit + 1, SEARCH_RESULT_CAP)));
  if (query !== "")
    argv.push("--", query);
  return {
    argv,
    checked: false,
    readOnly: true,
    env: hostEnv(target),
    parse: (r) => limited(rowsOrNull(r, parsePrSearchHit), limit, SEARCH_RESULT_CAP)
  };
}
function createPr(opts, target) {
  const argv = ["pr", "create", ...repoArgs(target), "--head", opts.head, "--base", opts.base];
  if (opts.draft)
    argv.push("--draft");
  argv.push("--title", opts.title, "--body", opts.body);
  return {
    argv,
    checked: true,
    readOnly: false,
    parse(r) {
      const urls = r.stdout.split(`
`).map((l) => l.trim()).filter((l) => /^https?:\/\//.test(l));
      return urls[urls.length - 1] ?? "";
    }
  };
}
function editPr(number, opts, target) {
  const argv = ["pr", "edit", String(number), ...repoArgs(target)];
  if (opts.title !== undefined)
    argv.push("--title", opts.title);
  if (opts.body !== undefined)
    argv.push("--body", opts.body);
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
function editPrBody(number, body, target) {
  return editPr(number, { body }, target);
}
function prUpdateBranch(number, style = "merge", target) {
  const argv = ["pr", "update-branch", String(number), ...repoArgs(target)];
  if (style === "rebase")
    argv.push("--rebase");
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
function prSetDraft(number, draft, target) {
  const argv = ["pr", "ready", String(number), ...repoArgs(target)];
  if (draft)
    argv.push("--undo");
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
function issueCommentEdit(commentId, body, target) {
  if (!/^[0-9]+$/.test(commentId)) {
    throw new RangeError(`issueCommentEdit: commentId must be a numeric REST id, got ${JSON.stringify(commentId)}`);
  }
  return {
    argv: [
      "api",
      ...hostArgs(target),
      "-X",
      "PATCH",
      fillRepo(`repos/{owner}/{repo}/issues/comments/${commentId}`, target),
      "-f",
      `body=${body}`
    ],
    checked: true,
    readOnly: false,
    parse: nothing2
  };
}
function prMerge(number, opts, target) {
  const argv = [
    "pr",
    "merge",
    String(number),
    ...repoArgs(target),
    `--${opts.method}`,
    "--match-head-commit",
    opts.headSha
  ];
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
var REVIEW_THREADS_QUERY = "query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){pullRequest(number:$number){reviewThreads(first:100){pageInfo{hasNextPage} nodes{isResolved isOutdated comments(last:1){nodes{author{login}}}}}}}}";
function prReviewThreads(number, target) {
  checkTarget(target);
  const [owner, name] = target?.repo?.split("/") ?? [];
  const repo = owner === undefined || name === undefined ? ["-F", "owner={owner}", "-F", "name={repo}"] : ["-f", `owner=${owner}`, "-f", `name=${name}`];
  return {
    argv: [
      "api",
      "graphql",
      ...hostArgs(target),
      ...repo,
      "-F",
      `number=${number}`,
      "-f",
      `query=${REVIEW_THREADS_QUERY}`
    ],
    checked: false,
    readOnly: true,
    parse(r) {
      if (r.exitCode !== 0)
        return null;
      let data;
      try {
        data = JSON.parse(r.stdout);
      } catch {
        return null;
      }
      const threads = data?.data?.repository?.pullRequest?.reviewThreads;
      if (threads === undefined || !Array.isArray(threads.nodes))
        return null;
      if (threads.pageInfo?.hasNextPage === true)
        return null;
      return threads.nodes.map((n) => {
        const login = n.comments?.nodes?.[0]?.author?.login;
        return {
          isResolved: n.isResolved === true,
          isOutdated: n.isOutdated === true,
          lastCommentAuthor: typeof login === "string" ? login : null
        };
      });
    }
  };
}
var PR_ACTIVITY_ITEM_TYPES = [
  "ISSUE_COMMENT",
  "PULL_REQUEST_REVIEW",
  "PULL_REQUEST_COMMIT",
  "CLOSED_EVENT",
  "REOPENED_EVENT",
  "MERGED_EVENT",
  "READY_FOR_REVIEW_EVENT",
  "CONVERT_TO_DRAFT_EVENT",
  "HEAD_REF_FORCE_PUSHED_EVENT",
  "BASE_REF_CHANGED_EVENT"
];
var PR_ACTIVITY_REVIEW_COMMENTS = 100;
var PR_ACTIVITY_REVIEW_THREADS = 100;
var ACTOR = "author { __typename login }";
var TEXT = "fullDatabaseId body lastEditedAt url";
var REVIEW_COMMENT = `id ${ACTOR} createdAt ${TEXT} path line originalLine outdated replyTo { id fullDatabaseId }`;
var PR_ACTIVITY_QUERY = [
  "query($owner: String!, $name: String!, $number: Int!, $since: DateTime, $endCursor: String) {",
  "  repository(owner: $owner, name: $name) {",
  "    pullRequest(number: $number) {",
  `      timelineItems(first: 100, after: $endCursor, since: $since, itemTypes: [${PR_ACTIVITY_ITEM_TYPES.join(", ")}]) {`,
  "        pageInfo { hasNextPage endCursor }",
  "        nodes {",
  "          __typename",
  `          ... on IssueComment { id ${ACTOR} createdAt ${TEXT} }`,
  `          ... on PullRequestReview { id ${ACTOR} state submittedAt ${TEXT}`,
  `            comments(first: ${PR_ACTIVITY_REVIEW_COMMENTS}) { totalCount nodes { ${REVIEW_COMMENT} } } }`,
  "          ... on PullRequestCommit { id commit { oid committedDate messageHeadline author { user { __typename login } } } }",
  "          ... on ClosedEvent { id actor { __typename login } createdAt }",
  "          ... on ReopenedEvent { id actor { __typename login } createdAt }",
  "          ... on MergedEvent { id actor { __typename login } createdAt mergeCommit: commit { oid } }",
  "          ... on ReadyForReviewEvent { id actor { __typename login } createdAt }",
  "          ... on ConvertToDraftEvent { id actor { __typename login } createdAt }",
  "          ... on HeadRefForcePushedEvent { id actor { __typename login } createdAt beforeCommit { oid } afterCommit { oid } }",
  "          ... on BaseRefChangedEvent { id actor { __typename login } createdAt previousRefName currentRefName }",
  "        }",
  "      }",
  `      reviewThreads(first: ${PR_ACTIVITY_REVIEW_THREADS}) { totalCount nodes {`,
  `        comments(first: ${PR_ACTIVITY_REVIEW_COMMENTS}) { totalCount nodes { ${REVIEW_COMMENT}`,
  `          pullRequestReview { id ${ACTOR} state submittedAt ${TEXT} } } } } }`,
  "    }",
  "  }",
  "}"
].join(`
`);
var ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i;
function isoTime(text) {
  const m = ISO_DATE_TIME.exec(text);
  if (m === null)
    return Number.NaN;
  const [year, month, day, hour] = m.slice(1, 5).map(Number);
  const calendar = new Date(0);
  calendar.setUTCFullYear(year, month - 1, day);
  const real = calendar.getUTCFullYear() === year && calendar.getUTCMonth() === month - 1 && calendar.getUTCDate() === day && hour <= 23;
  return real ? Date.parse(text) : Number.NaN;
}
function prActivity(number, opts = {}, target) {
  if (!Number.isSafeInteger(number) || number <= 0) {
    throw new RangeError(`prActivity: number must be a positive integer, got ${number}`);
  }
  const variables = {
    owner: fromTarget("owner"),
    name: fromTarget("repo"),
    number
  };
  const since = opts.since;
  if (since !== undefined && since !== null && since !== "") {
    const time = isoTime(since);
    if (Number.isNaN(time)) {
      throw new RangeError(`prActivity: since must be an ISO 8601 date and time with a zone, got ${JSON.stringify(since)}`);
    }
    variables["since"] = new Date(time).toISOString();
  }
  const sinceTime = typeof variables["since"] === "string" ? Date.parse(variables["since"]) : null;
  const query = graphql(PR_ACTIVITY_QUERY, variables, { paginate: true }, target);
  return {
    ...query,
    absent: noSuch("pr"),
    parse(r) {
      const pages = query.parse(r);
      return pages === null ? null : parsePrActivity(pages, sinceTime);
    }
  };
}
function createLabel(opts, target) {
  notAFlag("createLabel name", opts.name);
  const argv = [
    "label",
    "create",
    opts.name,
    ...repoArgs(target),
    "--color",
    opts.color,
    "--description",
    opts.description,
    "--force"
  ];
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
function editLabel(name, opts, target) {
  notAFlag("editLabel name", name);
  const argv = ["label", "edit", name, ...repoArgs(target)];
  if (opts.color !== undefined)
    argv.push("--color", opts.color);
  if (opts.description !== undefined)
    argv.push("--description", opts.description);
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
function setIssueLabel(number, currentLabel, newLabel, target) {
  const argv = ["issue", "edit", String(number), ...repoArgs(target)];
  if (currentLabel !== null)
    argv.push("--remove-label", currentLabel);
  argv.push("--add-label", newLabel);
  return { argv, checked: true, readOnly: false, parse: nothing2 };
}
function prDiff(number, target) {
  return {
    argv: ["pr", "diff", String(number), ...repoArgs(target)],
    checked: true,
    readOnly: true,
    parse: (r) => r.stdout
  };
}
function prComment(number, body, target) {
  return {
    argv: ["pr", "comment", String(number), ...repoArgs(target), "--body", body],
    checked: true,
    readOnly: false,
    parse(r) {
      const lines = r.stdout.split(`
`).map((l) => l.trim()).filter((l) => l !== "");
      const last = lines[lines.length - 1] ?? "";
      return /^https?:\/\//.test(last) ? last : "";
    }
  };
}
function createReview(number, opts, target) {
  const payload = {
    commit_id: opts.commitId,
    body: opts.body,
    event: "COMMENT",
    comments: opts.comments.map((c) => ({
      path: c.path,
      line: c.line,
      side: "RIGHT",
      body: c.body
    }))
  };
  return {
    argv: [
      "api",
      ...hostArgs(target),
      "--method",
      "POST",
      fillRepo(`repos/{owner}/{repo}/pulls/${number}/reviews`, target),
      "--input",
      "-"
    ],
    checked: true,
    readOnly: false,
    input: JSON.stringify(payload),
    parse(r) {
      try {
        const url = JSON.parse(r.stdout).html_url;
        return typeof url === "string" ? url : "";
      } catch {
        return "";
      }
    }
  };
}
function raw(argv) {
  return {
    argv: [...argv],
    checked: false,
    readOnly: false,
    probe: true,
    leaveColour: true,
    parse: (r) => r
  };
}
function rawChecked(argv) {
  return { argv: [...argv], checked: true, readOnly: false, leaveColour: true, parse: (r) => r };
}
function pickPrForBranch(rows, branch) {
  if (rows === null)
    return null;
  const list = "rows" in rows ? rows.rows : rows;
  return list.find((r) => r.headRefName === branch) ?? null;
}
function branchPr(result) {
  if (result === null)
    return null;
  return result.rows.find((r) => r.state === "OPEN") ?? result.rows[0] ?? null;
}
function branchPrFields(fields) {
  return withFields(fields, ["number", "state", "headRefName"]);
}
function needsMergeStateRetry(pr) {
  return pr.mergeable === "UNKNOWN" || pr.mergeStateStatus === "UNKNOWN";
}

// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/run.js
function verbEnv(verb) {
  if (verb.leaveColour === true)
    return verb.env;
  return { ...NO_COLOUR_ENV, ...verb.env };
}
function runVerb(verb, runner, opts) {
  const run = { cwd: opts.cwd };
  if (verb.input !== undefined)
    run.input = verb.input;
  const env = verbEnv(verb);
  if (env !== undefined)
    run.env = env;
  if (opts.timeoutMs !== undefined)
    run.timeoutMs = opts.timeoutMs;
  const result = verb.checked ? runCheckedGh(runner, verb.argv, run) : runner.run(verb.argv, run);
  return settle2(verb, result, runner.binary);
}

// ../../../../@osdlc+typed-gh@0.20.1+e154a6929a67600d/node_modules/@osdlc/typed-gh/dist/sync.js
var defaultRunnerFactory = (binary) => spawnRunner(binary, { absolutePathOnly: true });
var MERGE_STATE_RETRY_DELAY_MS = 1500;

class Gh {
  repo;
  hostname;
  boundCwd;
  target;
  runner;
  tried;
  softened;
  constructor(cwdOrOptions, options = {}) {
    const opts = typeof cwdOrOptions === "string" ? options : cwdOrOptions;
    if (typeof cwdOrOptions !== "string")
      requireRepo("Gh", opts);
    checkTarget(opts);
    this.boundCwd = typeof cwdOrOptions === "string" ? cwdOrOptions : undefined;
    this.repo = opts.repo;
    this.hostname = opts.hostname;
    this.target = { repo: opts.repo, hostname: opts.hostname };
    this.runner = opts.runner ?? defaultRunnerFactory("gh");
  }
  get cwd() {
    return this.boundCwd ?? process.cwd();
  }
  at(cwd) {
    return new Gh(cwd, { runner: this.runner, repo: this.repo, hostname: this.hostname });
  }
  withRepo(repo) {
    const opts = { runner: this.runner, repo, hostname: this.hostname };
    return this.boundCwd === undefined ? new Gh(opts) : new Gh(this.boundCwd, opts);
  }
  withHostname(hostname) {
    const opts = { runner: this.runner, hostname };
    return this.boundCwd === undefined ? new Gh({ ...opts, repo: this.repo }) : new Gh(this.boundCwd, { ...opts, repo: this.repo });
  }
  get try() {
    return this.tried ??= triedSync(this);
  }
  get soft() {
    return this.softened ??= softSync(this);
  }
  raw(argv, opts = {}) {
    return this.exec(raw(argv), opts.timeoutMs);
  }
  rawChecked(argv, opts = {}) {
    return this.exec(rawChecked(argv), opts.timeoutMs);
  }
  exec(verb, timeoutMs) {
    return runVerb(verb, this.runner, { cwd: this.cwd, timeoutMs });
  }
  read(verb, timeoutMs) {
    return this.exec(verb, timeoutMs);
  }
  prList(opts = {}) {
    return this.read(prList(opts, this.target), opts.timeoutMs);
  }
  prView(ref, opts = {}) {
    return this.exec(prView(ref, opts.fields ?? PR_VIEW_FIELDS, this.target), opts.timeoutMs);
  }
  prFind(input, opts = {}) {
    const ref = parsePrRef(input);
    if (ref === null)
      return null;
    const fields = opts.fields ?? PR_LIST_FIELDS;
    const call = { fields, timeoutMs: opts.timeoutMs };
    if (ref.kind === "url")
      return this.prView(ref.url, call);
    if (ref.kind === "branch")
      return prForBranchOn(this, ref.name, call);
    const client = ref.repo === null ? this : this.withRepo(ownerRepoSlug(ref.repo));
    const pr = client.prView(ref.number, call);
    return pr !== null || ref.orBranch === null ? pr : prForBranchOn(this, ref.orBranch, call);
  }
  openPrFor(branch, opts = {}) {
    const rows = this.prList({
      head: branch,
      limit: opts.limit ?? 5,
      fields: opts.fields ?? PR_REF_FIELDS,
      timeoutMs: opts.timeoutMs
    });
    return pickPrForBranch(rows, branch);
  }
  prViewSettled(number, opts = {}) {
    const attempts = Math.max(1, opts.attempts ?? 3);
    const sleep = opts.sleep ?? sleepSync;
    let last = null;
    for (let i = 0;i < attempts; i += 1) {
      last = this.prView(number, opts);
      if (last === null || !needsMergeStateRetry(last))
        return last;
      if (i < attempts - 1)
        sleep(MERGE_STATE_RETRY_DELAY_MS);
    }
    return last;
  }
  prBody(number, opts = {}) {
    return this.read(prBody(number, this.target), opts.timeoutMs);
  }
  api(endpoint, opts = {}) {
    return this.exec(api2(endpoint, opts, this.target), opts.timeoutMs);
  }
  graphql(query, variables = {}, opts = {}) {
    return this.read(graphql(query, variables, opts, this.target), opts.timeoutMs);
  }
  labelList(opts = {}) {
    return this.read(labelList(opts, this.target), opts.timeoutMs);
  }
  issueList(opts = {}) {
    return this.read(issueList(opts, this.target), opts.timeoutMs);
  }
  issueView(number, opts = {}) {
    return this.exec(issueView(number, this.target), opts.timeoutMs);
  }
  repoList(owner, opts = {}) {
    return this.read(repoList(owner, opts, this.target), opts.timeoutMs);
  }
  repoView(repo, opts = {}) {
    return this.exec(repoView(repo, opts.fields ?? REPO_FIELDS, this.target), opts.timeoutMs);
  }
  searchPrs(query, opts = {}) {
    return this.read(searchPrs(query, opts, this.target), opts.timeoutMs);
  }
  installed() {
    return this.exec(installed());
  }
  authenticated() {
    return this.authStatus().ok;
  }
  authStatus() {
    return this.exec(authStatus(this.target));
  }
  ready() {
    return this.installed() && this.authenticated();
  }
  ownerRepo(remoteUrl) {
    return remoteUrl === null ? null : parseOwnerRepo(remoteUrl);
  }
  createPr(opts) {
    return this.exec(createPr(opts, this.target));
  }
  editPr(number, opts) {
    this.exec(editPr(number, opts, this.target));
  }
  prDiff(number) {
    return this.exec(prDiff(number, this.target));
  }
  prComment(number, body) {
    return this.exec(prComment(number, body, this.target));
  }
  createReview(number, opts) {
    return this.exec(createReview(number, opts, this.target));
  }
  editPrBody(number, body) {
    this.exec(editPrBody(number, body, this.target));
  }
  prUpdateBranch(number, style = "merge") {
    this.exec(prUpdateBranch(number, style, this.target));
  }
  prSetDraft(number, draft) {
    this.exec(prSetDraft(number, draft, this.target));
  }
  issueCommentEdit(commentId, body) {
    this.exec(issueCommentEdit(commentId, body, this.target));
  }
  prMerge(number, opts) {
    this.exec(prMerge(number, opts, this.target));
  }
  prReviewThreads(number) {
    return this.read(prReviewThreads(number, this.target));
  }
  prActivity(number, opts = {}) {
    return this.exec(prActivity(number, opts, this.target), opts.timeoutMs);
  }
  createLabel(opts) {
    this.exec(createLabel(opts, this.target));
  }
  editLabel(name, opts) {
    this.exec(editLabel(name, opts, this.target));
  }
  setIssueLabel(number, currentLabel, newLabel) {
    this.exec(setIssueLabel(number, currentLabel, newLabel, this.target));
  }
}
function prForBranchOn(gh, branch, call) {
  const rows = gh.prList({
    head: branch,
    state: "all",
    limit: 20,
    fields: branchPrFields(call.fields),
    timeoutMs: call.timeoutMs
  });
  return branchPr(rows);
}
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/git/repo.js
function withoutColor(runner) {
  const env = { NO_COLOR: "1", CLICOLOR_FORCE: undefined, GH_FORCE_TTY: undefined };
  return {
    binary: runner.binary,
    run: (argv, opts) => runner.run(argv, { ...opts, env: { ...opts.env, ...env } })
  };
}
function topLevel2(cwd, runner) {
  const root = guardCommand("could not find the git repository", () => new Git(cwd, { runner }).topLevel());
  if (root === null) {
    const message = `not a git repository: ${cwd}`;
    throw new CodeStatsError(message, {
      kind: "needs-git",
      failure: { kind: "not-a-repo", message }
    });
  }
  return root;
}
function openRepo(cwd, runners = {}) {
  const gitRunner = runners.git ?? spawnRunner("git");
  const root = topLevel2(cwd, gitRunner);
  return {
    root,
    git: new Git(root, { runner: gitRunner }),
    gitBytes: runners.gitBytes ?? spawnRunnerBytes("git"),
    gh: new Gh(root, { runner: withoutColor(runners.gh ?? spawnRunner("gh")) })
  };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/files/attributes.js
import { readFileSync as readFileSync4 } from "node:fs";
import { join as join7 } from "node:path";

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/linguist.js
var LINGUIST_ATTRIBUTES = {
  "linguist-generated": "generated",
  "linguist-vendored": "vendored",
  "linguist-documentation": "documentation"
};
function isLinguistAttribute(name) {
  return Object.hasOwn(LINGUIST_ATTRIBUTES, name);
}
function linguistValue(state) {
  if (state === "unspecified")
    return;
  return state !== "unset" && state !== "false";
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/files/walk.js
var import_ignore = __toESM(require_ignore(), 1);
import { existsSync as existsSync3, readdirSync as readdirSync2, readFileSync as readFileSync3, statSync as statSync4 } from "node:fs";
import { join as join6, resolve as resolve6 } from "node:path";
var SKIPPED_DIRECTORIES = [".git", ".hg", ".svn", ".jj", "node_modules"];
function readText(file) {
  try {
    return readFileSync3(file, "utf8");
  } catch {
    return null;
  }
}
function gitDirOf(root) {
  const dotGit = join6(root, ".git");
  const link = readText(dotGit);
  if (link === null)
    return existsSync3(dotGit) ? dotGit : null;
  const gitDir = /^gitdir: (.+)$/m.exec(link)?.[1]?.trim();
  if (gitDir === undefined)
    return null;
  const own = resolve6(root, gitDir);
  const common = readText(join6(own, "commondir"))?.trim();
  return common === undefined ? own : resolve6(own, common);
}
function scopesAt(root, dir) {
  const gitDir = dir === "" ? gitDirOf(root) : null;
  const texts = [
    gitDir === null ? null : readText(join6(gitDir, "info", "exclude")),
    readText(join6(root, dir, ".gitignore"))
  ].filter((t) => t !== null);
  if (texts.length === 0)
    return [];
  const rules = import_ignore.default();
  for (const text of texts)
    rules.add(text);
  return [{ base: dir, rules }];
}
function ignored(scopes, path, isDir) {
  let out = false;
  for (const s of scopes) {
    const rel = s.base === "" ? path : path.slice(s.base.length + 1);
    const test = s.rules.test(isDir ? `${rel}/` : rel);
    if (test.ignored)
      out = true;
    else if (test.unignored)
      out = false;
  }
  return out;
}
function wanted(dir, paths) {
  if (paths.length === 0)
    return true;
  return paths.some((p) => isWithin(p, dir) || isWithin(dir, p));
}
function within(file, paths) {
  return paths.length === 0 || paths.some((p) => isWithin(file, p));
}
function listFiles(root, paths = [], inRepository = false) {
  const out = [];
  const walk = (dir, scopes) => {
    const inScope = [...scopes, ...scopesAt(root, dir)];
    const entries = readdirSync2(join6(root, dir), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      const path = dir === "" ? entry.name : `${dir}/${entry.name}`;
      if (SKIPPED_DIRECTORIES.includes(entry.name))
        continue;
      if (entry.isDirectory()) {
        if (!wanted(path, paths))
          continue;
        if (inRepository && existsSync3(join6(root, path, ".git")))
          continue;
        if (!ignored(inScope, path, true))
          walk(path, inScope);
      } else if (entry.isFile() && within(path, paths) && !ignored(inScope, path, false)) {
        out.push(path);
      }
    }
  };
  if (statSync4(root).isDirectory())
    walk("", []);
  return out;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/files/attributes.js
function tokenState(token) {
  if (token.startsWith("-"))
    return [token.slice(1), "unset"];
  if (token.startsWith("!"))
    return [token.slice(1), "unspecified"];
  const eq = token.indexOf("=");
  return eq < 0 ? [token, "set"] : [token.slice(0, eq), token.slice(eq + 1)];
}
var tokensOf = (text) => text.trim().split(/\s+/).filter((t) => t !== "").map(tokenState);
var linesOf = (text) => text.split(/\r?\n/).map((raw) => raw.trimStart()).filter((line) => line !== "" && !line.startsWith("#"));
var MACRO_LINE = /^\[attr\]([\w.][\w.-]*)(?:\s(.*))?$/;
function addMacros(macros, text) {
  for (const line of linesOf(text)) {
    const m = MACRO_LINE.exec(line);
    if (m !== null)
      macros.set(m[1], tokensOf(m[2] ?? ""));
  }
}
function splitLine(line) {
  if (line.startsWith('"')) {
    const close = /^"(?:[^"\\]|\\.)*"/.exec(line);
    if (close !== null)
      return [unquoteCPath(close[0]), line.slice(close[0].length)];
  }
  const space = line.search(/\s/);
  return space < 0 ? [line, ""] : [line.slice(0, space), line.slice(space)];
}
function compile2(pattern) {
  if (pattern.startsWith("!") || pattern.endsWith("/"))
    return null;
  const anchored = pattern.includes("/");
  const isMatch = compileGlobs([anchored ? pattern.replace(/^\//, "") : pattern], {
    dot: true,
    nobrace: true,
    noextglob: true,
    posix: true
  });
  if (anchored)
    return isMatch;
  return (path) => isMatch(path.slice(path.lastIndexOf("/") + 1));
}
function parseRules(text, macros) {
  const rules = [];
  for (const line of linesOf(text)) {
    if (line.startsWith("[attr]"))
      continue;
    const [pattern, rest] = splitLine(line);
    const tokens = tokensOf(rest).filter(([name]) => isLinguistAttribute(name) || macros.has(name));
    if (tokens.length === 0)
      continue;
    const matches = compile2(pattern);
    if (matches !== null)
      rules.push({ matches, tokens });
  }
  return rules;
}
function fill2(known, macros, [name, state]) {
  if (known.has(name))
    return;
  known.set(name, state);
  const expansion = state === "set" ? macros.get(name) : undefined;
  if (expansion !== undefined)
    fillAll(known, macros, expansion);
}
function fillAll(known, macros, tokens) {
  for (let i = tokens.length - 1;i >= 0; i -= 1)
    fill2(known, macros, tokens[i]);
}
function linguistAttributesFrom(files, attributesFile, infoText) {
  const topText = attributesFile("") ?? "";
  const macros = new Map;
  addMacros(macros, topText);
  addMacros(macros, infoText);
  const cache = new Map([["", parseRules(topText, macros)]]);
  const rulesIn = (dir) => {
    let rules = cache.get(dir);
    if (rules === undefined) {
      rules = parseRules(attributesFile(dir) ?? "", macros);
      cache.set(dir, rules);
    }
    return rules;
  };
  const info = parseRules(infoText, macros);
  const out = new Map;
  for (const file of files) {
    const known = new Map;
    const apply = (rules, path) => {
      for (let i = rules.length - 1;i >= 0; i -= 1) {
        const rule = rules[i];
        if (rule.matches(path))
          fillAll(known, macros, rule.tokens);
      }
    };
    apply(info, file);
    const parts = file.split("/");
    for (let depth = parts.length - 1;depth >= 0; depth -= 1) {
      apply(rulesIn(parts.slice(0, depth).join("/")), parts.slice(depth).join("/"));
    }
    const attributes = {};
    for (const [name, key] of Object.entries(LINGUIST_ATTRIBUTES)) {
      const state = known.get(name);
      const value = state === undefined ? undefined : linguistValue(state);
      if (value !== undefined)
        attributes[key] = value;
    }
    if (Object.keys(attributes).length > 0)
      out.set(file, attributes);
  }
  return out;
}
function attributeDirs(files) {
  const dirs = new Set([""]);
  for (const file of files) {
    const parts = file.split("/");
    for (let depth = 1;depth < parts.length; depth += 1)
      dirs.add(parts.slice(0, depth).join("/"));
  }
  return [...dirs];
}
function infoAttributes(root) {
  const gitDir = gitDirOf(root);
  try {
    return gitDir === null ? "" : readFileSync4(join7(gitDir, "info", "attributes"), "utf8");
  } catch {
    return "";
  }
}
function readLinguistAttributes(root, files) {
  const onDisk = (dir) => {
    try {
      return readFileSync4(join7(root, dir, ".gitattributes"), "utf8");
    } catch {
      return null;
    }
  };
  return linguistAttributesFrom(files, onDisk, infoAttributes(root));
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/git/tree.js
var REGULAR_FILE = new Set(["100644", "100755"]);
function listTree(repo, rev, paths) {
  const entries = guardCommand(`could not list ${rev}`, () => repo.git.lsTree(rev, { recursive: true, paths: [...paths] }));
  return entries.filter((e) => e.type === "blob" && REGULAR_FILE.has(e.mode)).map((e) => ({ path: e.path, sha: e.sha }));
}
var attributesFileIn = (dir) => dir === "" ? ".gitattributes" : `${dir}/.gitattributes`;
function linguistAttributes(repo, paths, rev) {
  if (rev === null)
    return readLinguistAttributes(repo.root, paths);
  const files = readAt(repo, rev, attributeDirs(paths).map(attributesFileIn), undefined);
  const textIn = (dir) => {
    const c = files.get(attributesFileIn(dir));
    return c?.kind === "text" ? c.text : null;
  };
  return linguistAttributesFrom(paths, textIn, infoAttributes(repo.root));
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/classify.js
var PUNCTUATION_ONLY = /^[{}()[\];,]+$/;
var PUNCTUATION_LINE = /^[{}()[\];,][{}()[\];,\s]*$/;
var LICENCE_TEXT = /copyright\s+(?:\(c\)|©|\d{4})|SPDX-License-Identifier|licensed under|permission is hereby granted|all rights reserved/i;
var SPDX = /SPDX-License-Identifier:/;
var HEADER_LINES = 40;
function baseKind(language, line, f) {
  if (line.trim() === "")
    return "blank";
  if (f.code) {
    if (language.category === "prose")
      return "doc";
    if (language.category === "legal")
      return "boilerplate";
    return "logic";
  }
  return f.doc ? "doc" : "comment";
}
function markBoilerplateCode(language, facts, kinds) {
  let open = 0;
  let joined = false;
  let prefixes = [];
  for (const [i, f] of facts.entries()) {
    if (kinds[i] !== "logic")
      continue;
    const statement = f.codeText.trim();
    const pending = prefixes;
    prefixes = [];
    if (open > 0 || joined) {
      kinds[i] = "boilerplate";
      open = Math.max(0, open + bracketDelta(f.structure));
      joined = f.joinsNext;
    } else if (f.startsInString) {
      continue;
    } else if (language.boilerplate.some((r) => r.test(statement))) {
      kinds[i] = "boilerplate";
      for (const p of pending)
        kinds[p] = "boilerplate";
      open = /[{([,]$/.test(f.structure.trimEnd()) ? Math.max(0, bracketDelta(f.structure)) : 0;
      joined = f.joinsNext;
    } else if (PUNCTUATION_LINE.test(statement)) {
      kinds[i] = "boilerplate";
    } else if (language.boilerplatePrefixes.some((r) => r.test(statement))) {
      prefixes = [...pending, i];
    }
  }
}
function markLicence(lines, kinds, endsInComment) {
  let i = isShebang(lines[0]) ? 1 : 0;
  while (i < lines.length && kinds[i] === "blank")
    i += 1;
  const header = [];
  for (;i < Math.min(lines.length, HEADER_LINES); i += 1) {
    const kind = kinds[i];
    if (kind === "comment")
      header.push(i);
    else if (!(kind === "blank" && endsInComment(i - 1)))
      break;
  }
  if (header.some((h) => LICENCE_TEXT.test(lines[h]))) {
    for (const h of header)
      kinds[h] = "boilerplate";
  }
  for (const [n, line] of lines.entries()) {
    if ((kinds[n] === "comment" || kinds[n] === "doc") && SPDX.test(line))
      kinds[n] = "boilerplate";
  }
}
function finishKinds(language, lines, kinds, traits) {
  for (const [i, t] of traits.entries())
    if (t.bracedComment)
      kinds[i] = t.doc ? "doc" : "comment";
  if (language.category === "prose" || language.category === "legal")
    return kinds;
  for (const [i, kind] of kinds.entries()) {
    if (kind === "comment" || kind === "doc") {
      const text = lines[i].trim();
      if (language.boilerplateComments.some((r) => r.test(text)))
        kinds[i] = "boilerplate";
    }
  }
  markLicence(lines, kinds, (i) => traits[i]?.endsInComment === true);
  if (isShebang(lines[0]))
    kinds[0] = "boilerplate";
  return kinds;
}
function classifyLines(language, lines) {
  const facts = lexLines(language, lines);
  const kinds = facts.map((f, i) => baseKind(language, lines[i], f));
  markBoilerplateCode(language, facts, kinds);
  return finishKinds(language, lines, kinds, facts);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/prefix.js
var COMMENT_OPENERS = ["//", "/*", "*/", "*", "#", "<!--", "-->", "--", ";"];
function prefixKind(line, language) {
  const s = line.trim();
  if (s === "")
    return "blank";
  if (language == null)
    return COMMENT_OPENERS.some((c) => s.startsWith(c)) ? "comment" : "logic";
  const at = line.length - line.trimStart().length;
  const opens = (m) => s.startsWith(m) && lineCommentOpens(language, m, line, at);
  if (language.lineComments.some(opens))
    return "comment";
  const blocks = language.blockComments;
  if (blocks.some(([open, close]) => s.startsWith(open) || s.startsWith(close)))
    return "comment";
  return s.startsWith("*") && blocks.some(([open]) => open === "/*") ? "comment" : "logic";
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/scan/registry.js
var KINDS = new Set(CONTENT_KINDS);
function runCustom(scanner, text, path, lineCount) {
  let kinds;
  try {
    kinds = [...scanner.scan(text, path)];
  } catch (e) {
    return String(e);
  }
  if (kinds.length !== lineCount)
    return `${kinds.length} kinds for ${lineCount} lines`;
  const bad = kinds.find((k) => !KINDS.has(k));
  return bad === undefined ? kinds : `not a content kind: ${String(bad)}`;
}
function createScannerRegistry(options = {}) {
  const custom = options.scanners ?? [];
  function resolve(path, firstLine) {
    const scanner = custom.find((s) => {
      try {
        return s.matches(path);
      } catch {
        return false;
      }
    });
    const table = detectLanguage(path, firstLine);
    const language = table !== null ? { name: table.name, category: table.category } : scanner !== undefined ? { name: scanner.language, category: scanner.category ?? "programming" } : { name: null, category: null };
    return { scanner, table, language };
  }
  function scan(text, path) {
    const lines = splitLines(text);
    const { scanner, table, language } = resolve(path, lines[0]);
    let fallback = null;
    if (scanner !== undefined) {
      const kinds = runCustom(scanner, text, path, lines.length);
      if (typeof kinds !== "string")
        return { ...language, kinds, reader: "scanner", fallback };
      fallback = { reason: "scanner-failed", detail: `${scanner.id}: ${kinds}` };
    } else if (table === null) {
      fallback = { reason: "unknown-language", detail: path };
    }
    return table !== null ? { ...language, kinds: classifyLines(table, lines), reader: "table", fallback } : { ...language, kinds: lines.map((l) => prefixKind(l)), reader: "one-line", fallback };
  }
  return { languageOf: (path, firstLine) => resolve(path, firstLine).language, scan };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/notes.js
var LINGUIST_UNREAD = "linguist attributes could not be read";
var READER_NAME = {
  table: "the built-in language table",
  "one-line": "the one-line comment rule"
};
function listed(items, shown = 5) {
  const head = items.slice(0, shown).join(", ");
  return items.length > shown ? `${head}, and ${items.length - shown} more` : head;
}
function emptyPathsNote(paths, files) {
  const empty = paths.filter((p) => p !== "." && !files.some((f) => isWithin(f, p)));
  return empty.length === 0 ? null : `no files under ${listed(empty)}`;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/count.js
function buildCountReport(source, paths, files, options = {}) {
  const registry = options.registry ?? createScannerRegistry();
  const classifyGroup = createGroupClassifier(options.groups);
  const total = emptyKindCounts();
  const languages = new Map;
  const groups = Object.fromEntries(FILE_GROUPS.map((g) => [
    g,
    { files: 0, lines: 0, kinds: isUnreviewed(g) ? null : emptyKindCounts() }
  ]));
  const fileList = [];
  const skipped = [];
  let unknown = 0;
  const failed = { table: [], "one-line": [] };
  let lines = 0;
  let read = 0;
  for (const file of files) {
    read += 1;
    if (file.content.kind !== "text") {
      skipped.push({ path: file.path, reason: file.content.kind });
      continue;
    }
    const text = file.content.text;
    const language = registry.languageOf(file.path, firstLine2(text));
    const group = classifyGroup({
      path: file.path,
      category: language.category,
      attributes: file.attributes,
      text
    });
    const g = groups[group];
    const scan = g.kinds === null ? null : registry.scan(text, file.path);
    const lineCount = scan === null ? splitLines(text).length : scan.kinds.length;
    g.files += 1;
    g.lines += lineCount;
    lines += lineCount;
    let kinds = null;
    if (scan !== null && g.kinds !== null) {
      kinds = countKinds(scan.kinds.map((k) => kindInGroup(group, k)));
      addKindCounts(g.kinds, kinds);
      addKindCounts(total, kinds);
      const row = languages.get(scan.name) ?? {
        language: scan.name,
        files: 0,
        lines: 0,
        kinds: emptyKindCounts()
      };
      row.files += 1;
      row.lines += lineCount;
      addKindCounts(row.kinds, kinds);
      languages.set(scan.name, row);
      if (scan.fallback?.reason === "unknown-language")
        unknown += 1;
      else if (scan.fallback !== null && scan.reader !== "scanner") {
        failed[scan.reader].push(`${file.path} (${scan.fallback.detail})`);
      }
    }
    if (options.detail === true) {
      fileList.push({ path: file.path, language: language.name, group, lines: lineCount, kinds });
    }
  }
  const notes = [];
  if (unknown > 0) {
    notes.push(`${unknown} file(s) of no known language were read with the one-line comment rule`);
  }
  for (const reader of ["table", "one-line"]) {
    const paths = failed[reader];
    if (paths.length > 0) {
      notes.push(`a scanner failed on ${paths.length} file(s), which ${READER_NAME[reader]} read instead: ${listed(paths)}`);
    }
  }
  return {
    schema: 1,
    source,
    paths: [...paths],
    files: read - skipped.length,
    lines,
    kinds: total,
    languages: [...languages.values()].sort((a, b) => b.lines - a.lines || (a.language ?? "").localeCompare(b.language ?? "")),
    groups,
    fileList: options.detail === true ? fileList : null,
    skipped,
    notes
  };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/analysis/api.js
var API_LANGUAGES = ["ts", "rust"];
var TS_ENTRY = /^index\.(?:ts|tsx|mts|cts|js|mjs|cjs)$/;
function apiLanguage(path) {
  if (path.endsWith(".rs"))
    return "rust";
  if (isTsSource(path) && !/\.(?:test|spec)\./.test(path))
    return "ts";
  return null;
}
function isEntryPoint(path) {
  return TS_ENTRY.test(basename(path));
}
function tsMembers(ts, path, source) {
  const out = new Map;
  if (ts === null || !/\bexport\b/.test(source))
    return out;
  const sf = parseSource(ts, path, source);
  for (const st of sf.statements) {
    if (!ts.isClassDeclaration(st) && !ts.isInterfaceDeclaration(st))
      continue;
    const mods = ts.canHaveModifiers(st) ? ts.getModifiers(st) : undefined;
    if (!mods?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) || st.name === undefined)
      continue;
    for (const m of st.members) {
      const name = m.name;
      if (name === undefined || ts.isPrivateIdentifier(name))
        continue;
      const mm = ts.canHaveModifiers(m) ? ts.getModifiers(m) : undefined;
      if (mm?.some((x) => x.kind === ts.SyntaxKind.PrivateKeyword || x.kind === ts.SyntaxKind.ProtectedKeyword)) {
        continue;
      }
      const body = "body" in m && m.body !== undefined ? m.body : null;
      const init = "initializer" in m && m.initializer !== undefined ? m.initializer : null;
      const end = body?.getStart(sf) ?? init?.getStart(sf) ?? m.end;
      add2(out, `${st.name.text}.${name.getText(sf)}`, norm(source.slice(m.getStart(sf), end)).replace(/[;,]$/, ""));
    }
  }
  return out;
}
var norm = (s) => s.replace(/\s+/g, " ").trim();
function add2(map, name, sig) {
  const prev = map.get(name);
  map.set(name, prev === undefined ? sig : [...prev.split(`
`), sig].sort().join(`
`));
}
var TS_DECL = /^export\s+(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(function\*?|class|interface|type|enum|const enum|const|let|var|namespace)\s+([A-Za-z0-9_$]+)(.*)$/;
var TS_LIST = /export\s+(type\s+)?\{([^}]*)\}(?:\s*from\s*['"]([^'"]+)['"])?/g;
var TS_STAR = /export\s+\*(?:\s+as\s+([A-Za-z0-9_$]+))?\s+from\s+['"]([^'"]+)['"]/g;
var RUST_DECL = /^\s*pub\s+((?:(?:const|async|unsafe|extern(?:\s+"[^"]*")?)\s+)*)(fn|struct|enum|trait|const|static|type|mod|union)\s+(mut\s+)?([A-Za-z0-9_]+)(.*)$/;
var RUST_USE = /(?:^|[;}\s])pub\s+use\s+([^;]+);/g;
function topLevelItems(list) {
  const items = [];
  let depth = 0;
  let start = 0;
  for (let i = 0;i < list.length; i += 1) {
    if (list[i] === "{")
      depth += 1;
    else if (list[i] === "}")
      depth -= 1;
    else if (list[i] === "," && depth === 0) {
      items.push(list.slice(start, i));
      start = i + 1;
    }
  }
  items.push(list.slice(start));
  return items.map((i) => i.trim()).filter((i) => i !== "");
}
function useTreeNames(tree, prefix = []) {
  const open = tree.indexOf("{");
  if (open >= 0 && tree.endsWith("}")) {
    const head = tree.slice(0, open).split("::").filter(Boolean);
    return topLevelItems(tree.slice(open + 1, -1)).flatMap((item) => useTreeNames(item, [...prefix, ...head]));
  }
  const [path = "", alias] = tree.split(/\s+as\s+/);
  const segments = [...prefix, ...path.split("::").filter(Boolean)];
  const last = segments.at(-1);
  if (last === "*")
    return [[`* from ${segments.slice(0, -1).join("::")}`, segments.join("::")]];
  const own = last === "self" ? segments.slice(0, -1) : segments;
  const name = alias ?? own.at(-1) ?? "";
  const full = own.join("::") + (alias === undefined ? "" : ` as ${alias}`);
  return name === "" ? [] : [[name, full]];
}
var LEXED_AS = { ts: "TypeScript", rust: "Rust" };
function stripComments(language, source) {
  const lexed = languageNamed(LEXED_AS[language]);
  if (lexed === null)
    throw new Error(`${LEXED_AS[language]} is missing from the language table`);
  return lexLines(lexed, source.split(`
`)).map((f) => f.codeText).join(`
`);
}
function extractApi(language, source, path, ts) {
  const out = new Map;
  if (language === "rust") {
    const stripped = stripComments("rust", source);
    for (const line of stripped.split(`
`)) {
      const m = RUST_DECL.exec(line);
      if (m === null)
        continue;
      const [, quals, kind, mut, name, tail] = m;
      const rest = norm(tail.split(/[{;]/)[0]);
      add2(out, `${kind} ${name}`, norm(`${quals}${kind} ${mut ?? ""}${name}${rest}`));
    }
    for (const m of stripped.matchAll(RUST_USE)) {
      for (const [name, full] of useTreeNames(m[1].replace(/\s+/g, " ").trim())) {
        add2(out, `use ${name}`, `pub use ${full.replace(/\s*::\s*/g, "::")}`);
      }
    }
    return out;
  }
  const stripped = stripComments("ts", source);
  for (const line of stripped.split(`
`)) {
    const m = TS_DECL.exec(line);
    if (m === null)
      continue;
    const kind = m[1];
    let rest = m[3];
    if (kind === "const" || kind === "let" || kind === "var")
      rest = rest.split(/=(?!>)/)[0];
    else if (["class", "interface", "enum", "namespace"].includes(kind))
      rest = rest.split("{")[0];
    add2(out, m[2], norm(`${kind} ${m[2]}${rest}`));
  }
  for (const m of stripped.matchAll(TS_LIST)) {
    const from = m[3] ?? "";
    for (const item of m[2].split(",")) {
      const part = norm(item).replace(/^type\s+/, "");
      if (part === "")
        continue;
      const exported = part.split(/\s+as\s+/).pop();
      out.set(exported, norm(`${m[1] ?? ""}{ ${part} } ${from}`));
    }
  }
  for (const m of stripped.matchAll(TS_STAR)) {
    out.set(m[1] ?? `* from ${m[2]}`, `export * from ${m[2]}`);
  }
  if (/^export\s+default\b/m.test(stripped))
    out.set("default", "export default");
  for (const [k, v] of tsMembers(ts, path, source))
    out.set(k, v);
  return out;
}
function diffApi(before, after) {
  const delta = { added: [], removed: [], changed: [] };
  for (const [name, sig] of after) {
    const old = before.get(name);
    if (old === undefined)
      delta.added.push(name);
    else if (old !== sig)
      delta.changed.push(name);
  }
  for (const name of before.keys())
    if (!after.has(name))
      delta.removed.push(name);
  return delta;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/diff.js
function emptyKindOperations() {
  return Object.fromEntries(CONTENT_KINDS.map((k) => [k, Object.fromEntries(OPERATIONS.map((o) => [o, 0]))]));
}
function textOf2(content) {
  return content?.kind === "text" ? content.text : null;
}
function sideKinds(registry, path, text, lines, haveContent) {
  if (lines.length === 0)
    return { kinds: [], estimate: null };
  if (text !== null) {
    if (linesMatch(splitLines(text), lines)) {
      const scan = registry.scan(text, path);
      const kinds = lines.map((l) => scan.kinds[l.at - 1]);
      const estimate = scan.reader === "scanner" || scan.fallback === null ? null : { reason: scan.fallback.reason, reader: scan.reader };
      return { kinds, estimate };
    }
  }
  const { name } = registry.languageOf(path, text === null ? undefined : firstLine2(text));
  const language = name === null ? null : languageNamed(name);
  return {
    kinds: lines.map((l) => prefixKind(l.text, language)),
    estimate: { reason: haveContent ? "unreadable" : "no-commits", reader: "one-line" }
  };
}
function fileStates(files, content, attributes, options) {
  const registry = options.registry ?? createScannerRegistry();
  const classifyGroup = createGroupClassifier(options.groups);
  const text = files.filter((f) => !f.binary && f.entry === "file");
  const before = content?.base(text.filter((f) => f.status !== "added").map((f) => f.oldPath ?? f.path));
  const after = content?.head(text.filter((f) => f.status !== "deleted").map((f) => f.path));
  return files.map((f) => {
    const beforeText = f.status === "added" ? null : textOf2(before?.get(f.oldPath ?? f.path));
    const afterText = f.status === "deleted" ? null : textOf2(after?.get(f.path));
    const sample = afterText ?? beforeText ?? undefined;
    const language = registry.languageOf(f.path, sample === undefined ? undefined : firstLine2(sample));
    const group = classifyGroup({
      path: f.path,
      category: language.category,
      attributes: attributes?.get(f.path),
      text: sample
    });
    const reviewed = !isUnreviewed(group) && !f.binary && f.entry === "file";
    const none = { kinds: [], estimate: null };
    const removed = reviewed ? sideKinds(registry, f.oldPath ?? f.path, beforeText, f.removed, content !== null) : none;
    const added = reviewed ? sideKinds(registry, f.path, afterText, f.added, content !== null) : none;
    return {
      diff: f,
      group,
      language: language.name,
      before: beforeText,
      after: afterText,
      reviewed,
      added: added.kinds.map((k) => kindInGroup(group, k)),
      removed: removed.kinds.map((k) => kindInGroup(group, k)),
      estimate: removed.estimate ?? added.estimate,
      dependencies: dependencyChange(f, { before: beforeText, after: afterText })
    };
  });
}
function tally(state, ops) {
  const counts = emptyKindOperations();
  for (const [i, op] of ops.added.entries())
    counts[state.added[i]][op] += 1;
  for (const [i, op] of ops.removed.entries()) {
    if (op === "removed")
      counts[state.removed[i]].removed += 1;
  }
  return counts;
}
function addKindOperations(into, from) {
  for (const k of CONTENT_KINDS)
    for (const o of OPERATIONS)
      into[k][o] += from[k][o];
}
function categoryRows(fileList) {
  return CHANGE_CATEGORIES.flatMap((category) => {
    const members = fileList.filter((f) => f.category === category);
    if (members.length === 0)
      return [];
    const top = [...members].sort((a, b) => b.added + b.removed - (a.added + a.removed) || a.path.localeCompare(b.path)).slice(0, 5).map((f) => f.path);
    const added = members.reduce((n, f) => n + f.added, 0);
    const removed = members.reduce((n, f) => n + f.removed, 0);
    return [{ category, files: members.length, added, removed, top }];
  });
}
var ESTIMATE_REASON = {
  unreadable: "their text could not be read or did not match the diff",
  "unknown-language": "their language is not known",
  "scanner-failed": "their scanner failed"
};
function estimateNotes(states) {
  const reasons = Object.keys(ESTIMATE_REASON);
  return reasons.flatMap((reason) => ["one-line", "table"].flatMap((reader) => {
    const paths = states.filter((s) => s.estimate?.reason === reason && s.estimate.reader === reader).map((s) => s.diff.path);
    if (paths.length === 0)
      return [];
    return [
      `kinds for ${paths.length} file(s) come from ${READER_NAME[reader]}, because ${ESTIMATE_REASON[reason]}: ${listed(paths)}`
    ];
  }));
}
function reportOfFiles(change, files, content, options = {}) {
  const notes = [];
  const attributes = content === null ? new Map : content.attributes(files.map((f) => f.path));
  if (attributes === null)
    notes.push(LINGUIST_UNREAD);
  const states = fileStates(files, content, attributes, options);
  const reviewed = new Set(states.filter((s) => s.reviewed).map((s) => s.diff));
  const { operations, pairs } = pairLines(files, (f) => reviewed.has(f));
  for (const p of pairs) {
    const before = states[p.removed.file].removed[p.removed.index];
    const after = states[p.added.file].added[p.added.index];
    if (before === undefined || after === undefined || before === after)
      continue;
    operations[p.removed.file].removed[p.removed.index] = "removed";
    operations[p.added.file].added[p.added.index] = "added";
  }
  const total = emptyKindOperations();
  const groups = Object.fromEntries(FILE_GROUPS.map((g) => [g, { files: 0, added: 0, removed: 0 }]));
  const fileList = states.map((s, i) => {
    const d = s.diff;
    const g = groups[s.group];
    g.files += 1;
    g.added += d.added.length;
    g.removed += d.removed.length;
    const counts = s.reviewed ? tally(s, operations[i]) : null;
    if (counts !== null)
      addKindOperations(total, counts);
    return {
      path: d.path,
      oldPath: d.oldPath,
      status: d.status,
      entry: d.entry,
      similarity: d.similarity,
      binary: d.binary,
      language: s.language,
      group: s.group,
      category: categorizeChange(d, s),
      added: d.added.length,
      removed: d.removed.length,
      kindOperations: counts
    };
  });
  notes.push(...estimateNotes(states));
  const analysis = options.analysis === false ? notRequested() : content === null ? skippedAnalysis(change.label, notes) : analyse(states.filter((s) => s.reviewed && s.group !== "docs" && s.group !== "instructions"), options, notes);
  return {
    schema: 1,
    change: { ...change },
    files: files.length,
    lines: {
      added: files.reduce((n, f) => n + f.added.length, 0),
      removed: files.reduce((n, f) => n + f.removed.length, 0)
    },
    kindOperations: total,
    groups,
    categories: categoryRows(fileList),
    fileList,
    dependencies: states.flatMap((s) => s.dependencies ?? []),
    ...analysis,
    notes
  };
}
function emptyComplexity(note) {
  return {
    status: "skipped",
    note,
    analyzers: [],
    totalBefore: 0,
    totalAfter: 0,
    functionsChanged: 0,
    files: [],
    movers: []
  };
}
function notRequested() {
  const why = "the API and complexity passes were not asked for";
  return { api: { status: "skipped", note: why, changes: [] }, complexity: emptyComplexity(why) };
}
function skippedAnalysis(label, notes) {
  const why = `${label}'s commits are not in this checkout, so line kinds come from the one-line ` + "comment rule and the API and complexity passes are skipped";
  notes.push(why);
  return { api: { status: "skipped", note: why, changes: [] }, complexity: emptyComplexity(why) };
}
function analysisSkip(s, read, maxFiles, late) {
  const unreadable = s.before === null && s.diff.status !== "added" || s.after === null && s.diff.status !== "deleted";
  if (unreadable)
    return "unreadable";
  if (read >= maxFiles)
    return `file cap ${maxFiles}`;
  return late ? "time budget" : null;
}
function analyse(candidates, options, notes) {
  const now = options.now ?? Date.now;
  const deadline = now() + (options.analysisBudgetMs ?? 20000);
  const maxFiles = options.maxAnalysisFiles ?? 150;
  const ts = typeScriptSource(options.typescript ?? null);
  const allAnalyzers = options.analyzers ?? [];
  let analyzers = allAnalyzers.filter((a) => a.available());
  const api = { status: "ok", note: null, changes: [] };
  const complexity = emptyComplexity(null);
  const steps = [];
  let read = 0;
  withParseMemo(() => {
    for (const s of candidates) {
      const path = s.diff.path;
      const language = s.group === "tests" ? null : apiLanguage(path);
      const analyzer = analyzers.find((a) => a.matches(path));
      if (language === null && analyzer === undefined)
        continue;
      const skip = analysisSkip(s, read, maxFiles, now() > deadline);
      if (skip !== null) {
        steps.push(`${path} (${skip})`);
        continue;
      }
      read += 1;
      const before = s.before ?? "";
      const after = s.after ?? "";
      if (language !== null) {
        const compiler = language === "ts" ? ts.load() : null;
        const d = diffApi(extractApi(language, before, path, compiler), extractApi(language, after, path, compiler));
        if (d.added.length + d.removed.length + d.changed.length > 0) {
          const entry = language === "ts" && isEntryPoint(path);
          api.changes.push({ file: path, language, entry, ...d });
        }
      }
      if (analyzer !== undefined) {
        const step = { path, analyzer, texts: [before, after] };
        if (analyzer.analyzeAll === undefined) {
          try {
            step.sides = [scoreText(analyzer, before, path), scoreText(analyzer, after, path)];
          } catch (e) {
            step.sides = errorOf(e);
          }
        }
        steps.push(step);
      }
    }
  });
  scoreBatches(steps, now, deadline);
  const skipped = [];
  for (const step of steps) {
    if (typeof step === "string")
      skipped.push(step);
    else if (step.sides instanceof Error)
      skipped.push(`${step.path} (${step.sides.message})`);
    else
      scoreComplexity(complexity, step.path, ...step.sides);
  }
  if (!ts.found()) {
    api.note = "class and interface members were not read: the typescript package was not found";
  }
  analyzers = analyzers.filter((a) => a.available());
  complexity.analyzers = analyzers.map((a) => a.id);
  if (analyzers.length === 0) {
    complexity.note = "no complexity analyzer available (install typescript or lizard)";
  } else {
    complexity.status = "ok";
    const scored = (path) => analyzers.some((a) => a.matches(path));
    const missing = allAnalyzers.filter((u) => !analyzers.includes(u) && candidates.some((s) => u.matches(s.diff.path) && !scored(s.diff.path)));
    if (missing.length > 0) {
      const ids = missing.map((a) => a.id).join(", ");
      complexity.note = `files in languages with no available analyzer (${ids}) were not scored`;
      notes.push(complexity.note);
    }
  }
  complexity.movers.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta) || x.path.localeCompare(y.path) || x.name.localeCompare(y.name));
  complexity.movers = complexity.movers.slice(0, options.maxMovers ?? 60);
  if (skipped.length > 0) {
    notes.push(`skipped ${skipped.length} file(s) in the API and complexity passes: ${listed(skipped)}`);
  }
  return { api, complexity };
}
var errorOf = (e) => e instanceof Error ? e : new Error(String(e));
var scoreText = (analyzer, text, path) => text === "" ? new Map : analyzer.analyze(text, path);
var BATCH_FILES = 25;
var MIN_BATCH_MS = 5000;
function scoreBatches(steps, now, deadline) {
  const pending = steps.filter((s) => typeof s !== "string" && s.sides === undefined);
  for (const analyzer of new Set(pending.map((s) => s.analyzer))) {
    const mine = pending.filter((s) => s.analyzer === analyzer);
    for (let i = 0;i < mine.length; i += BATCH_FILES) {
      const batch = mine.slice(i, i + BATCH_FILES);
      const left = deadline - now();
      if (left < 0) {
        for (const s of batch)
          s.sides = new Error("time budget");
        continue;
      }
      const sources = batch.flatMap((s) => s.texts.filter((text) => text !== "").map((text) => ({ text, path: s.path })));
      let scored;
      try {
        const options = Number.isFinite(left) ? { timeoutMs: Math.max(left, MIN_BATCH_MS) } : {};
        scored = analyzer.analyzeAll(sources, options);
      } catch (e) {
        for (const s of batch)
          s.sides = errorOf(e);
        continue;
      }
      let next = 0;
      const side = (text) => text === "" ? new Map : scored[next++] ?? new Map;
      for (const s of batch)
        s.sides = [side(s.texts[0]), side(s.texts[1])];
    }
  }
}
function scoreComplexity(complexity, path, before, after) {
  const sum = (m) => [...m.values()].reduce((n, v) => n + v, 0);
  let touched = 0;
  for (const name of new Set([...before.keys(), ...after.keys()])) {
    const b = before.get(name) ?? null;
    const a = after.get(name) ?? null;
    if (b === a)
      continue;
    touched += 1;
    complexity.movers.push({
      path,
      name,
      before: b,
      after: a,
      delta: (a ?? 0) - (b ?? 0),
      anonymous: name.includes("<anonymous")
    });
  }
  const totalBefore = sum(before);
  const totalAfter = sum(after);
  complexity.totalBefore += totalBefore;
  complexity.totalAfter += totalAfter;
  complexity.functionsChanged += touched;
  if (touched > 0 || totalBefore !== totalAfter) {
    complexity.files.push({
      path,
      before: totalBefore,
      after: totalAfter,
      functionsBefore: before.size,
      functionsAfter: after.size
    });
  }
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/measure.js
function fromRoot(root, cwd, paths) {
  if (paths.length === 0)
    return [];
  const from = realpathSync2(cwd);
  return paths.map((p) => {
    const rel = relativeWithin(root, p, from);
    if (rel === null) {
      throw new CodeStatsError(`${p} is outside the repository`, { kind: "bad-input" });
    }
    return rel;
  });
}
function attributesOf(repo, options, paths, rev) {
  return options.linguist === false ? new Map : linguistAttributes(repo, paths, rev);
}
function* treeFiles(repo, tree, attributes, maxBytes) {
  let k = 0;
  for (const [, content] of streamObjects(repo, tree.map((f) => f.sha), maxBytes)) {
    const { path } = tree[k++];
    yield { path, content, attributes: attributes.get(path) };
  }
}
function countTree(options) {
  const repo = openRepo(options.cwd, options.runners);
  const paths = fromRoot(repo.root, options.cwd, options.paths ?? []);
  const rev = options.rev ?? "HEAD";
  const commit = resolveCommit(repo, rev);
  const tree = listTree(repo, commit, paths);
  const files = tree.map((f) => f.path);
  const attributes = attributesOf(repo, options, files, commit);
  const report = buildCountReport({ label: rev, commit }, paths, treeFiles(repo, tree, attributes, options.maxBytes), options);
  const note = emptyPathsNote(paths, files);
  if (note !== null)
    report.notes.push(note);
  return report;
}
function changeContent(repo, change, options) {
  const base = change.base;
  if (base === null)
    return null;
  const { maxBytes } = options;
  const head = change.head;
  return {
    base: (paths) => readAt(repo, base, paths, maxBytes),
    head: (paths) => head === null ? readFiles(repo.root, paths, maxBytes) : readAt(repo, head, paths, maxBytes),
    attributes: (paths) => attributesOf(repo, options, paths, head)
  };
}
function remembering(content) {
  const base = new Map;
  const head = new Map;
  if (content === null)
    return { content, texts: { base, head } };
  const keep = (into, read) => {
    for (const [path, c] of read)
      into.set(path, c);
    return read;
  };
  return {
    content: {
      base: (paths) => keep(base, content.base(paths)),
      head: (paths) => keep(head, content.head(paths)),
      attributes: (paths) => content.attributes(paths)
    },
    texts: { base, head }
  };
}
function measured(repo, spec, options) {
  const change = resolveChange(repo, spec);
  if (options.requireCommits === true && change.base === null) {
    const fetch = change.pr === null ? "fetch them" : `run \`gh pr checkout ${change.pr}\` or fetch them`;
    throw new CodeStatsError(`the commits of ${change.label} are not in this checkout; ${fetch} first`, {
      kind: "failed"
    });
  }
  const typescript = options.typescript === undefined ? typeScriptAt(repo.root) : options.typescript;
  const analyzers = options.analyzers ?? defaultAnalyzers(typescript);
  const files = parseDiff(readDiff(repo, change));
  const { content, texts } = remembering(changeContent(repo, change, options));
  const report = reportOfFiles(change, files, content, { ...options, typescript, analyzers });
  return { repo, change, files, report, texts };
}
function measure(repo, spec, options) {
  return measured(repo, spec, options).report;
}
function measureChange(spec, options) {
  return measured(openRepo(options.cwd, options.runners), spec, options);
}
function diffChange(spec, options) {
  return measureChange(spec, options).report;
}
function compareChanges(a, b, options) {
  const repo = openRepo(options.cwd, options.runners);
  return { schema: 1, a: measure(repo, a, options), b: measure(repo, b, options) };
}
function editPrBody3(pr, edit, options) {
  const repo = openRepo(options.cwd, options.runners);
  const view = guardCommand(`could not read PR #${pr}`, () => repo.gh.prView(pr, { fields: ["number", "body"] }), "gh");
  if (view === null)
    throw new CodeStatsError(`no PR #${pr}`, { kind: "bad-input" });
  const body = edit(view.body);
  if (body === view.body)
    return false;
  guardCommand(`could not write PR #${pr}`, () => repo.gh.editPr(pr, { body }), "gh");
  return true;
}
function writePrBody(pr, block, options) {
  return editPrBody3(pr, (body) => spliceSection(body, block, STATS_SECTION), options);
}
async function worktreeManifests(lib, repo, isManifest) {
  const listed = guardCommand("could not list the working tree", () => repo.git.lsFiles({ cached: true, others: true, excludeStandard: true }));
  const manifests = new Set(listed.filter(isManifest));
  return (await lib.walkManifests(repo.root)).filter((m) => manifests.has(posix2(relative2(repo.root, m.path))));
}
async function manifestsAt(lib, repo, rev, isManifest) {
  const paths = listTree(repo, rev, []).map((f) => f.path).filter(isManifest);
  const contents = readAt(repo, rev, paths, undefined);
  const dir = mkdtempSync3(join8(tmpdir4(), "code-stats-manifests-"));
  try {
    for (const path of paths) {
      const content = contents.get(path);
      if (content?.kind !== "text")
        continue;
      mkdirSync(dirname4(join8(dir, path)), { recursive: true });
      writeFileSync3(join8(dir, path), content.text);
    }
    return await lib.walkManifests(dir);
  } finally {
    rmSync3(dir, { recursive: true, force: true });
  }
}
async function describeChange(spec, options) {
  const repo = openRepo(options.cwd, options.runners);
  const report = measure(repo, spec, options);
  const lib = await import("@osdlc/system-model/build");
  const isManifest = manifestTest(lib.MANIFEST_FILES);
  const { base, head } = report.change;
  const manifests = head === null ? await worktreeManifests(lib, repo, isManifest) : await manifestsAt(lib, repo, head, isManifest);
  const graph = lib.buildDependencyGraph(manifests, { includeExternal: false });
  const dirOf = new Map(graph.nodes.map((n) => [n.id, n.dir]));
  const dependencies = graph.edges.flatMap((e) => {
    const from = dirOf.get(e.from);
    const to = dirOf.get(e.to);
    return from == null || to == null ? [] : [{ from, to }];
  });
  const lost = report.fileList.some((f) => f.status === "deleted" ? isManifest(f.path) : f.oldPath !== null && isManifest(f.oldPath));
  const present = new Set(manifests.map((m) => m.dir));
  const deleted = base === null || !lost ? [] : (await manifestsAt(lib, repo, base, isManifest)).filter((m) => !present.has(m.dir));
  const packages = buildPackageMap(report, [...manifests, ...deleted], dependencies, options);
  return { report, packages, markdown: renderDescription(report, packages) };
}
function spliceDescription(body, description) {
  if (body.trim() === "")
    return description.markdown;
  let next = spliceSection(body, renderDiff(description.report), STATS_SECTION);
  next = spliceSection(next, renderPackageMap(description.packages), PACKAGES_SECTION);
  return spliceSection(next, renderRisk(description.report), RISK_SECTION);
}
function writeDescription(pr, description, options) {
  return editPrBody3(pr, (body) => spliceDescription(body, description), options);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/types.js
var UNREAD_KINDS = ["binary", "too-large", "missing"];
var CHANGE_KINDS = ["pr", "range", "merge-base", "worktree"];

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/report/schema.js
var count = number2().int().nonnegative();
function keyed(keys, value) {
  return object(Object.fromEntries(keys.map((k) => [k, value])));
}
var kindCountsSchema = keyed(CONTENT_KINDS, count);
var operationCountsSchema = keyed(OPERATIONS, count);
var kindOperationsSchema = keyed(CONTENT_KINDS, operationCountsSchema).describe("Changed lines by kind and operation. A changed or moved pair counts once, under its kind, so " + "added + changed + moved is the lines a diff adds and removed + changed + moved the lines it " + "removes. A pair whose lines are of two kinds counts as removed and added instead. A line " + "moved across files counts in the file it moved to.");
var countReportSchema = object({
  schema: literal(1),
  source: object({
    label: string2(),
    commit: string2().nullable().describe("Null for the working tree.")
  }),
  paths: array(string2()).describe("The paths measured: from the directory counted, or from the repository root for a commit. Empty is all."),
  files: count,
  lines: count,
  kinds: kindCountsSchema.describe("Lines by kind, generated and vendored files left out."),
  languages: array(object({
    language: string2().nullable().describe("Null for files of no known language."),
    files: count,
    lines: count,
    kinds: kindCountsSchema
  })),
  groups: keyed(FILE_GROUPS, object({
    files: count,
    lines: count,
    kinds: kindCountsSchema.nullable().describe("Null for generated and vendored files.")
  })),
  fileList: array(object({
    path: string2(),
    language: string2().nullable(),
    group: _enum(FILE_GROUPS),
    lines: count,
    kinds: kindCountsSchema.nullable()
  })).nullable().describe("Per-file rows, when asked for."),
  skipped: array(object({ path: string2(), reason: _enum(UNREAD_KINDS) })),
  notes: array(string2())
});
var lineDelta = object({ added: count, removed: count });
var names = array(string2());
var changeSchema = object({
  kind: _enum(CHANGE_KINDS),
  label: string2().describe("How output names it: `PR #7`, `a..b`, `main...HEAD`, `HEAD...worktree`."),
  pr: number2().nullable(),
  base: string2().nullable().describe("The starting commit; null for a PR whose commits are not in this checkout."),
  head: string2().nullable().describe("The ending commit; null for the working tree, or for a PR not in this checkout.")
});
var dependencyEntrySchema = object({ name: string2(), version: string2() });
var dependencyChangeSchema = object({
  file: string2(),
  added: array(dependencyEntrySchema),
  removed: array(dependencyEntrySchema),
  bumped: array(object({ name: string2(), from: string2(), to: string2() }))
});
var diffReportSchema = object({
  schema: literal(1),
  change: changeSchema,
  files: count,
  lines: lineDelta.describe("Lines the diff adds and removes, every file included."),
  kindOperations: kindOperationsSchema.describe("Changed lines by kind and operation, generated, vendored and non-text files left out."),
  groups: keyed(FILE_GROUPS, lineDelta.extend({ files: count })),
  categories: array(object({
    category: _enum(CHANGE_CATEGORIES),
    files: count,
    added: count,
    removed: count,
    top: names.describe("The files with the most changed lines, at most five.")
  })).describe("Every file in one category; empty categories left out."),
  fileList: array(object({
    path: string2(),
    oldPath: string2().nullable(),
    status: _enum(FILE_STATUSES),
    entry: _enum(ENTRY_KINDS),
    similarity: number2().nullable().describe("Rename similarity, percent."),
    binary: boolean2(),
    language: string2().nullable(),
    group: _enum(FILE_GROUPS),
    category: _enum(CHANGE_CATEGORIES),
    added: count,
    removed: count,
    kindOperations: kindOperationsSchema.nullable().describe("Null for generated, vendored and non-text files.")
  })),
  dependencies: array(dependencyChangeSchema),
  api: object({
    status: _enum(["ok", "skipped"]),
    note: string2().nullable(),
    changes: array(object({
      file: string2(),
      language: _enum(API_LANGUAGES),
      entry: boolean2().describe("A package entry point (`index.*`)."),
      added: names,
      removed: names,
      changed: names
    }))
  }),
  complexity: object({
    status: _enum(["ok", "skipped"]),
    note: string2().nullable(),
    analyzers: names,
    totalBefore: count,
    totalAfter: count,
    functionsChanged: count,
    files: array(object({
      path: string2(),
      before: count,
      after: count,
      functionsBefore: count,
      functionsAfter: count
    })),
    movers: array(object({
      path: string2(),
      name: string2(),
      before: count.nullable(),
      after: count.nullable(),
      delta: number2().int(),
      anonymous: boolean2().describe("An unnamed function, matched by enclosing scope and position.")
    }))
  }),
  notes: names.describe("Anything skipped, capped or estimated, and why.")
});
var compareReportSchema = object({
  schema: literal(1),
  a: diffReportSchema,
  b: diffReportSchema
});
var packageDependencySchema = object({ from: string2(), to: string2() });
var packageMapSchema = object({
  nodes: array(object({
    dir: string2().describe("Relative to the repository root; '' is the root."),
    label: string2().describe("The manifest names at `dir`; with none, the directory, or `(repository root)` for `''`."),
    status: _enum(["changed", "affected"]).describe("`changed` holds files of the change; `affected` depends on a changed package."),
    files: count,
    added: count,
    removed: count,
    logic: count.describe("Logic lines added, changed or moved.")
  })),
  edges: array(packageDependencySchema).describe("Dependencies between the nodes shown."),
  omitted: count.describe("Changed packages left out to keep the map readable."),
  omittedDependents: count.describe("Dependent packages left out for the same reason.")
});

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/tree-sitter/index.js
import { existsSync as existsSync4 } from "node:fs";
import { dirname as dirname5, join as join9 } from "node:path";

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/tree-sitter/grammars.js
var DIRECTIVE = /^['"]use (?:strict|client|server)['"]$/;
var REQUIRE = /^require\(\s*['"][^'"]*['"]\s*\)$/;
var TS_IMPORTS = [
  "import_statement",
  "export_statement",
  "expression_statement",
  "lexical_declaration",
  "variable_declaration"
];
var code2 = (node) => node.namedChildren.filter((c) => c !== null && !c.type.includes("comment"));
function isTsImport(node) {
  switch (node.type) {
    case "export_statement": {
      if (node.childForFieldName("source") !== null)
        return true;
      const parts = code2(node);
      return parts.length === 1 && parts[0].type === "export_clause";
    }
    case "expression_statement": {
      const [only, ...rest] = code2(node);
      return rest.length === 0 && only?.type === "string" && DIRECTIVE.test(only.text);
    }
    case "lexical_declaration":
    case "variable_declaration":
      return code2(node).every((d) => {
        const value = d.childForFieldName("value");
        return value != null && REQUIRE.test(value.text);
      });
    default:
      return true;
  }
}
var withoutBody = (node) => node.childForFieldName("body") === null;
function isCImport(node) {
  if (node.type !== "preproc_call")
    return true;
  const directive = node.childForFieldName("directive")?.text.replace(/\s+/g, "");
  const argument = node.childForFieldName("argument")?.text.trim();
  return directive === "#include" || directive === "#import" || directive === "#pragma" && argument === "once";
}
var C_IMPORTS = ["preproc_include", "preproc_call"];
function isRubyRequire(node) {
  if (node.type !== "call") {
    const body = node.childForFieldName("body");
    return body !== null && body.type === "call" && isRubyRequire(body);
  }
  const method = node.childForFieldName("method")?.text;
  return node.childForFieldName("receiver") === null && (method === "require" || method === "require_relative");
}
var PHP_INCLUDE = /^(?:require|include)(?:_once)?_expression$/;
function isPhpImport(node) {
  switch (node.type) {
    case "php_tag":
      return node.text.toLowerCase() === "<?php";
    case "namespace_definition":
      return withoutBody(node);
    case "expression_statement": {
      const [only, ...rest] = code2(node);
      return rest.length === 0 && only !== undefined && PHP_INCLUDE.test(only.type);
    }
    default:
      return true;
  }
}
function isShellSource(node) {
  const name = node.childForFieldName("name")?.text;
  return (name === "source" || name === ".") && node.childForFieldName("argument") !== null;
}
var BUILTIN_GRAMMARS = [
  {
    id: "typescript",
    language: "TypeScript",
    extensions: ["ts", "mts", "cts"],
    wasm: { package: "tree-sitter-typescript", file: "tree-sitter-typescript.wasm" },
    imports: TS_IMPORTS,
    isImport: isTsImport
  },
  {
    id: "tsx",
    language: "TypeScript",
    extensions: ["tsx"],
    wasm: { package: "tree-sitter-typescript", file: "tree-sitter-tsx.wasm" },
    imports: TS_IMPORTS,
    isImport: isTsImport
  },
  {
    id: "javascript",
    language: "JavaScript",
    extensions: ["js", "mjs", "cjs", "jsx"],
    wasm: { package: "tree-sitter-javascript", file: "tree-sitter-javascript.wasm" },
    imports: TS_IMPORTS,
    isImport: isTsImport
  },
  {
    id: "rust",
    language: "Rust",
    extensions: ["rs"],
    wasm: { package: "tree-sitter-rust", file: "tree-sitter-rust.wasm" },
    imports: ["use_declaration", "extern_crate_declaration", "mod_item"],
    isImport: (node) => node.type !== "mod_item" || withoutBody(node)
  },
  {
    id: "python",
    language: "Python",
    extensions: ["py", "pyi"],
    wasm: { package: "tree-sitter-python", file: "tree-sitter-python.wasm" },
    imports: ["import_statement", "import_from_statement", "future_import_statement"],
    docstrings: true
  },
  {
    id: "scala",
    language: "Scala",
    extensions: ["scala", "sc"],
    wasm: { package: "tree-sitter-scala", file: "tree-sitter-scala.wasm" },
    imports: ["import_declaration", "package_clause"],
    isImport: (node) => node.type !== "package_clause" || withoutBody(node)
  },
  {
    id: "go",
    language: "Go",
    extensions: ["go"],
    wasm: { package: "tree-sitter-go", file: "tree-sitter-go.wasm" },
    imports: ["package_clause", "import_declaration"]
  },
  {
    id: "java",
    language: "Java",
    extensions: ["java"],
    wasm: { package: "tree-sitter-java", file: "tree-sitter-java.wasm" },
    imports: ["package_declaration", "import_declaration"]
  },
  {
    id: "c",
    language: "C",
    extensions: ["c", "h"],
    wasm: { package: "tree-sitter-c", file: "tree-sitter-c.wasm" },
    imports: C_IMPORTS,
    isImport: isCImport,
    lineTokens: ["preproc_arg"]
  },
  {
    id: "cpp",
    language: "C++",
    extensions: [
      "cc",
      "cpp",
      "cxx",
      "c++",
      "ccm",
      "cppm",
      "cxxm",
      "c++m",
      "hh",
      "hpp",
      "hxx",
      "h++",
      "inl",
      "ipp",
      "ixx",
      "tpp"
    ],
    wasm: { package: "tree-sitter-cpp", file: "tree-sitter-cpp.wasm" },
    imports: C_IMPORTS,
    isImport: isCImport,
    lineTokens: ["preproc_arg"]
  },
  {
    id: "c_sharp",
    language: "C#",
    extensions: ["cs", "csx"],
    wasm: { package: "tree-sitter-c-sharp", file: "tree-sitter-c_sharp.wasm" },
    imports: ["using_directive", "file_scoped_namespace_declaration"]
  },
  {
    id: "ruby",
    language: "Ruby",
    extensions: ["rb"],
    wasm: { package: "tree-sitter-ruby", file: "tree-sitter-ruby.wasm" },
    imports: ["call", "if_modifier", "unless_modifier"],
    isImport: isRubyRequire
  },
  {
    id: "php",
    language: "PHP",
    extensions: ["php"],
    wasm: { package: "tree-sitter-php", file: "tree-sitter-php.wasm" },
    imports: [
      "php_tag",
      "namespace_use_declaration",
      "use_declaration",
      "namespace_definition",
      "expression_statement"
    ],
    isImport: isPhpImport
  },
  {
    id: "bash",
    language: "BASH",
    extensions: ["sh", "bash", "bashrc", "bash_profile", "bash_login", "bash_logout"],
    wasm: { package: "tree-sitter-bash", file: "tree-sitter-bash.wasm" },
    imports: ["command"],
    isImport: isShellSource
  }
];

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/tree-sitter/scanner.js
function isStringToken(type) {
  return type.includes("string") && type !== "template_string" && type !== "concatenated_string";
}
function isDocComment(language, text) {
  return startsDocLine(text, 0, language.doc.line) || startsDocBlock(text, 0, language.doc.block);
}
function isDocstring(node) {
  const [only, ...rest] = node.namedChildren;
  const strings = only?.type === "concatenated_string" ? only.namedChildren : [only];
  if (rest.length > 0 || strings.length === 0)
    return false;
  if (!strings.every((s) => s?.type === "string" && !/^[a-zA-Z]*[bB]/.test(s.text)))
    return false;
  const parent = node.parent;
  const first = parent?.namedChildren.find((c) => c !== null && !c.type.includes("comment"));
  if (parent === null || first?.id !== node.id)
    return false;
  if (parent.type === "module")
    return true;
  const owner = parent.type === "block" ? parent.parent?.type : undefined;
  return owner === "function_definition" || owner === "class_definition";
}
function classifyTree(grammar, language, root, lines) {
  const marks = lines.map(() => ({
    logic: false,
    import: false,
    punctuation: "",
    comment: false,
    doc: false,
    bracedComment: false,
    endsInComment: false,
    error: false
  }));
  const imports = new Set(grammar.imports);
  const lineTokens = new Set(grammar.lineTokens);
  const cursor = root.walk();
  const inImport = [false];
  try {
    walk:
      for (;; ) {
        const type = cursor.nodeType;
        if (cursor.startIndex !== cursor.endIndex) {
          const start = cursor.startPosition.row;
          const endPosition = cursor.endPosition;
          const endRow = endPosition.column === 0 && endPosition.row > start ? endPosition.row - 1 : endPosition.row;
          const end = Math.min(endRow, lines.length - 1);
          if (type === "ERROR")
            for (let r = start;r <= end; r += 1)
              marks[r].error = true;
          if (type.includes("comment")) {
            const doc = isDocComment(language, cursor.nodeText);
            for (let r = start;r <= end; r += 1) {
              marks[r][doc ? "doc" : "comment"] = true;
              if (r < end)
                marks[r].endsInComment = true;
            }
          } else if (grammar.docstrings === true && type === "expression_statement" && isDocstring(cursor.currentNode)) {
            for (let r = start;r <= end; r += 1)
              marks[r].doc = true;
          } else {
            const importing = inImport.at(-1) || imports.has(type) && (grammar.isImport?.(cursor.currentNode) ?? true);
            if (!isStringToken(type) && cursor.gotoFirstChild()) {
              inImport.push(importing);
              continue;
            }
            const pieces = importing || isStringToken(type) ? null : start === end ? [cursor.nodeText] : lineTokens.has(type) ? cursor.nodeText.split(/\r?\n/).map((p) => p.trim()) : null;
            for (let r = start;r <= end; r += 1) {
              const m = marks[r];
              const piece = pieces?.[r - start] ?? "";
              if (importing)
                m.import = true;
              else if (PUNCTUATION_ONLY.test(piece))
                m.punctuation += piece;
              else if (pieces === null || piece !== "")
                m.logic = true;
            }
          }
        }
        while (!cursor.gotoNextSibling()) {
          if (!cursor.gotoParent())
            break walk;
          inImport.pop();
        }
      }
  } finally {
    cursor.delete();
  }
  const fallback = marks.some((m) => m.error) ? classifyLines(language, lines) : null;
  const kinds = lines.map((line, i) => {
    const m = marks[i];
    if (m.error && fallback !== null)
      return fallback[i];
    if (line.trim() === "")
      return "blank";
    if (m.logic)
      return "logic";
    if (m.import)
      return "boilerplate";
    if (m.punctuation !== "") {
      m.bracedComment = (m.comment || m.doc) && m.punctuation === "{}";
      return "boilerplate";
    }
    if (m.doc)
      return "doc";
    return m.comment ? "comment" : "logic";
  });
  return finishKinds(language, lines, kinds, marks);
}
function treeSitterScanner(grammar, parser) {
  const language = languageNamed(grammar.language);
  if (language === null)
    throw new Error(`grammar ${grammar.id}: no language '${grammar.language}'`);
  const extensions = grammar.extensions.map((e) => `.${e}`);
  return {
    id: `tree-sitter-${grammar.id}`,
    language: language.name,
    category: language.category,
    matches: (path) => extensions.some((e) => path.toLowerCase().endsWith(e)),
    scan(text) {
      const lines = splitLines(text);
      const tree = parser.parse(stripBom(text));
      if (tree === null)
        throw new Error("the parser returned no tree");
      try {
        return classifyTree(grammar, language, tree.rootNode, lines);
      } finally {
        tree.delete();
      }
    }
  };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/tree-sitter/index.js
var __rewriteRelativeImportExtension = function(path, preserveJsx) {
  if (typeof path === "string" && /^\.\.?\//.test(path)) {
    return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function(m, tsx, d, ext, cm) {
      return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : d + ext + "." + cm.toLowerCase() + "js";
    });
  }
  return path;
};
async function loadRuntime(from) {
  const path = resolvePeer("web-tree-sitter", from);
  if (path === null) {
    throw new CodeStatsError("the web-tree-sitter package is not installed", { kind: "bad-input" });
  }
  try {
    return await import(__rewriteRelativeImportExtension(path));
  } catch (e) {
    throw new CodeStatsError(`web-tree-sitter could not be loaded: ${String(e)}`, { cause: e });
  }
}
function wasmPath(grammar, options, from) {
  if (options.grammarsDir !== undefined) {
    const file = join9(options.grammarsDir, grammar.wasm.file);
    if (existsSync4(file))
      return file;
  }
  const manifest = resolvePeer(`${grammar.wasm.package}/package.json`, from, (path) => existsSync4(join9(dirname5(path), grammar.wasm.file)));
  return manifest === null ? null : join9(dirname5(manifest), grammar.wasm.file);
}
async function createTreeSitterScanners(options = {}) {
  const from = options.resolveFrom ?? process.cwd();
  const { Language, Parser } = await loadRuntime(from);
  await Parser.init();
  const grammars = options.grammars ?? BUILTIN_GRAMMARS;
  const loads = await Promise.allSettled(grammars.map(async (grammar) => {
    const path = wasmPath(grammar, options, from);
    return path === null ? null : Language.load(path);
  }));
  const result = { scanners: [], missing: [], failed: [] };
  for (const [i, grammar] of grammars.entries()) {
    const load = loads[i];
    if (load.status === "fulfilled" && load.value === null) {
      result.missing.push(grammar.id);
      continue;
    }
    try {
      if (load.status === "rejected")
        throw load.reason;
      const parser = new Parser;
      parser.setLanguage(load.value);
      result.scanners.push(treeSitterScanner(grammar, parser));
    } catch (e) {
      result.failed.push({ id: grammar.id, reason: e instanceof Error ? e.message : String(e) });
    }
  }
  return result;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/shared.js
var COMMON_FLAGS = {
  generated: { kind: "list", valueName: "glob", help: "Count matching files as generated." },
  vendored: { kind: "list", valueName: "glob", help: "Count matching files as vendored." },
  instructions: {
    kind: "list",
    valueName: "glob",
    help: "Count matching files as agent instructions (their prose is logic)."
  },
  docs: { kind: "list", valueName: "glob", help: "Count matching files as docs." },
  tests: { kind: "list", valueName: "glob", help: "Count matching files as tests." },
  linguist: {
    kind: "boolean",
    negatable: true,
    help: "Ignore linguist attributes in .gitattributes."
  },
  treeSitter: {
    kind: "boolean",
    help: "Read TypeScript, JavaScript, Rust, Python, Scala, Go, Java, C, C++, C#, Ruby, PHP and Bash with tree-sitter (needs web-tree-sitter and the grammar packages)."
  }
};
function groupRules(values) {
  return Object.fromEntries(RULE_GROUPS.flatMap((g) => values[g] === undefined ? [] : [[g, values[g]]]));
}
var printJson = (value) => `${JSON.stringify(value, null, 2)}
`;
var NEEDS_GIT_HINT = "diff, compare, describe, prep and count --rev read git history; count without --rev reads the files on disk and needs no git.";

class ClassifiedError extends Error {
  failure;
  constructor(failure) {
    super(failure.message);
    this.name = "ClassifiedError";
    this.failure = failure;
  }
}
function appError(e) {
  if (e.kind === "bad-input")
    return new UsageError(e.message);
  const failure = e.failure === null ? null : { ...e.failure, message: e.message };
  if (e.kind === "needs-git") {
    const line = failure?.hint === undefined || failure.hint === "" ? e.message : `${e.message} ${failure.hint}`;
    return new CommandError(line, {
      hint: NEEDS_GIT_HINT,
      ...failure === null ? {} : { exit: exitCodeFor3(failure), code: failure.kind }
    });
  }
  return failure === null ? new CommandError(e.message) : new ClassifiedError(failure);
}
async function guarded(body) {
  try {
    return await body();
  } catch (e) {
    if (e instanceof CodeStatsError)
      throw appError(e);
    throw e;
  }
}
var texts = new WeakMap;
function answer(ctx, output, text) {
  if (!ctx.json)
    texts.set(output, text());
  return output;
}
var textOf3 = (output) => texts.get(output) ?? printJson(output);
async function commonOptions(values, ctx, runners) {
  return {
    cwd: ctx.cwd,
    runners,
    linguist: values.linguist,
    groups: groupRules(values),
    ...await registryOption(values.treeSitter, ctx)
  };
}
function changeSpecOf(values, named) {
  const parsed = named === undefined ? null : parseChangeSpec(named);
  let spec = parsed;
  if (values.worktree) {
    const lone = parsed?.kind === "merge-base" && parsed.head === "HEAD" && !named.includes("..");
    if (parsed !== null && !lone) {
      throw new CodeStatsError("--worktree takes a base ref, not a PR or a revision pair", {
        kind: "bad-input"
      });
    }
    spec = changeSpecFrom({ worktree: true, base: lone ? parsed.base : null });
  }
  if (!values.write)
    return { spec, writeTo: null };
  if (spec?.kind !== "pr") {
    throw new CodeStatsError("--write needs a PR number", { kind: "bad-input" });
  }
  return { spec, writeTo: spec.number };
}
function reportWrite(ctx, pr, wrote, what) {
  ctx.note(wrote ? `wrote ${what.wrote} into PR #${pr}` : `PR #${pr} already holds ${what.held}`);
}
async function registryOption(treeSitter, ctx) {
  if (!treeSitter)
    return {};
  const { scanners, missing, failed } = await createTreeSitterScanners({ resolveFrom: ctx.cwd });
  const unread = [...missing, ...failed.map((f) => `${f.id} (${f.reason})`)];
  if (unread.length > 0) {
    ctx.warn(`no tree-sitter grammar for ${unread.join(", ")}; the table reads those`);
  }
  return { registry: createScannerRegistry({ scanners }) };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/diff.js
var CHANGE_HELP = "A PR number (`123`, `#123`), `a..b` (exactly a to b), `a...b` (what b added since a), " + "or a ref (`ref...HEAD`).";
var DEFAULT_CHANGE_HELP = "Default: the branch against the remote's default branch (`origin/HEAD`), else `origin/main`.";
function diffCommand(runners) {
  return defineCommand({
    summary: "Statistics for one change: a PR, a revision pair or the working tree.",
    positionals: [{ name: "change", help: `${CHANGE_HELP} ${DEFAULT_CHANGE_HELP}` }],
    flags: {
      worktree: {
        kind: "boolean",
        help: "Measure the working tree against HEAD, or with a ref against its merge base with HEAD."
      },
      write: { kind: "boolean", help: "Write the statistics into the PR's body (needs a PR)." },
      detail: { kind: "boolean", help: "Every file and complexity mover." },
      ...COMMON_FLAGS
    },
    examples: [
      "diff",
      "diff 123 --write",
      "diff main...HEAD --detail",
      "diff --worktree --json",
      "diff origin/main --worktree"
    ],
    output: diffReportSchema,
    run: ({ flags, positionals: [named] }, ctx) => guarded(async () => {
      const { spec, writeTo } = changeSpecOf(flags, named);
      const report = diffChange(spec, await commonOptions(flags, ctx, runners));
      if (writeTo !== null) {
        const wrote = writePrBody(writeTo, renderDiff(report), { cwd: ctx.cwd, runners });
        reportWrite(ctx, writeTo, wrote, { wrote: "the statistics", held: "these statistics" });
      }
      return answer(ctx, report, () => `${renderDiff(report, { detail: flags.detail })}
`);
    }),
    text: textOf3
  });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/compare.js
function compareCommand(runners) {
  return defineCommand({
    summary: "Two changes measured the same way, side by side.",
    positionals: [
      { name: "a", required: true, help: CHANGE_HELP },
      { name: "b", required: true, help: "The second change, in the same forms." }
    ],
    flags: COMMON_FLAGS,
    examples: ["compare 123 456", "compare main~5..main~4 main~1..main --json"],
    readOnly: true,
    output: compareReportSchema,
    run: ({ flags, positionals: [a, b] }, ctx) => guarded(async () => {
      const report = compareChanges(parseChangeSpec(a), parseChangeSpec(b), await commonOptions(flags, ctx, runners));
      return answer(ctx, report, () => `${renderCompare(report)}
`);
    }),
    text: textOf3
  });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/files/count.js
import { realpathSync as realpathSync3 } from "node:fs";
function countDirectory(options) {
  let dir;
  try {
    dir = realpathSync3(options.dir);
  } catch {
    throw new CodeStatsError(`no such directory: ${options.dir}`, { kind: "bad-input" });
  }
  const checkout = checkoutRoot(dir);
  const top = checkout ?? dir;
  const prefix = relativeWithin(top, dir) ?? ".";
  const fromTop = (p) => prefix === "." ? p : p === "." ? prefix : `${prefix}/${p}`;
  const fromDir = (p) => prefix === "." ? p : p.slice(prefix.length + 1);
  const paths = (options.paths ?? []).map((p) => {
    const rel = relativeWithin(dir, p);
    if (rel === null) {
      throw new CodeStatsError(`${p} is outside ${options.dir}`, { kind: "bad-input" });
    }
    return rel;
  });
  const scope = paths.length === 0 || paths.includes(".") ? [fromTop(".")] : paths.map(fromTop);
  const files = listFiles(top, scope.filter((p) => p !== "."), checkout !== null);
  const attributes = options.linguist === false ? null : readLinguistAttributes(top, files);
  function* read() {
    for (const path of files) {
      yield {
        path: fromDir(path),
        content: readFile(top, path, options.maxBytes),
        attributes: attributes?.get(path)
      };
    }
  }
  const report = buildCountReport({ label: "files on disk", commit: null }, paths, read(), options);
  const note = emptyPathsNote(paths, files.map(fromDir));
  if (note !== null)
    report.notes.push(note);
  return report;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/count.js
function countCommand(runners) {
  return defineCommand({
    summary: "Lines by kind, language and file group for a whole tree.",
    positionals: [
      {
        name: "paths",
        variadic: true,
        help: "Files or directories to count. Default: everything."
      }
    ],
    flags: {
      rev: {
        kind: "string",
        valueName: "ref",
        help: "Count a commit, read from git, instead of the files on disk."
      },
      detail: { kind: "boolean", help: "Every language and a row per file." },
      ...COMMON_FLAGS
    },
    examples: ["count", "count src --detail", "count --rev HEAD~10 --json"],
    readOnly: true,
    output: countReportSchema,
    run: ({ flags, positionals: paths }, ctx) => guarded(async () => {
      const options = {
        ...await commonOptions(flags, ctx, runners),
        paths,
        detail: flags.detail
      };
      const report = flags.rev === undefined ? countDirectory({ dir: ctx.cwd, ...options }) : countTree({ rev: flags.rev, ...options });
      return answer(ctx, report, () => `${renderCount(report, { detail: flags.detail })}
`);
    }),
    text: textOf3
  });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/describe.js
var describeOutputSchema = object({ report: diffReportSchema, packages: packageMapSchema });
function describeCommand(runners) {
  return defineCommand({
    summary: "A PR description: prompts for the prose, then the statistics, a package map and risk signals.",
    positionals: [{ name: "change", help: `${CHANGE_HELP} ${DEFAULT_CHANGE_HELP}` }],
    flags: {
      worktree: {
        kind: "boolean",
        help: "Describe the working tree against HEAD, or with a ref against its merge base with HEAD."
      },
      write: {
        kind: "boolean",
        help: "Write it into the PR's body (needs a PR): the whole description into an empty body, else only the generated blocks."
      },
      ...COMMON_FLAGS
    },
    examples: ["describe", "describe 123 --write"],
    output: describeOutputSchema,
    run: ({ flags, positionals: [named] }, ctx) => guarded(async () => {
      const { spec, writeTo } = changeSpecOf(flags, named);
      const description = await describeChange(spec, await commonOptions(flags, ctx, runners));
      if (writeTo !== null) {
        const wrote = writeDescription(writeTo, description, { cwd: ctx.cwd, runners });
        reportWrite(ctx, writeTo, wrote, { wrote: "the description", held: "this description" });
      }
      const output = { report: description.report, packages: description.packages };
      return answer(ctx, output, () => description.markdown);
    }),
    text: textOf3
  });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/run.js
import { existsSync as existsSync5 } from "node:fs";
import { join as join11 } from "node:path";

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/checkout.js
import { lstatSync as lstatSync2, readFileSync as readFileSync5 } from "node:fs";
import { join as join10, resolve as resolve7 } from "node:path";

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/node.js
import { readlinkSync as readlinkSync2, realpathSync as realpathSync4, statSync as statSync5 } from "node:fs";
import { posix as posix4 } from "node:path";

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/errors.js
class PathError extends Error {
  name = "PathError";
  kind;
  constructor(kind, message) {
    super(message);
    this.kind = kind;
  }
}

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/text.js
function components(path) {
  const absolute = path.startsWith("/");
  const segs = path.split("/").filter((seg, i) => seg !== "" && (seg !== "." || i === 0 && !absolute));
  return { absolute, segs };
}
var RESERVED = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "CONIN$",
  "CONOUT$",
  ...["COM", "LPT"].flatMap((port) => [..."0123456789", "¹", "²", "³"].map((n) => `${port}${n}`))
]);
function windowsNames(rel) {
  const found = [];
  for (const segment of rel.split("/")) {
    const base = segment.split(/[.:]/, 1)[0].replace(/ +$/, "");
    if (RESERVED.has(asciiUpper(base)))
      found.push({ kind: "reserved_name", segment });
    else if (segment.includes(":"))
      found.push({ kind: "alternate_stream", segment });
  }
  return found;
}
function asciiUpper(text) {
  return text.replace(/[a-z]/g, (c) => c.toUpperCase());
}

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/lexical.js
function validateRelative(raw, options = {}) {
  const shown = JSON.stringify(raw);
  if (raw === "")
    throw new PathError("empty", "path is empty");
  if (raw.includes("\x00"))
    throw new PathError("nul", "path contains a NUL byte");
  if (raw.startsWith("~")) {
    throw new PathError("tilde", `path starts with \`~\`, which a shell would expand: ${shown}`);
  }
  if (/^[A-Za-z]:/.test(raw) || raw.startsWith("\\\\")) {
    throw new PathError("windows_path", `path looks like a Windows drive or UNC path: ${shown}`);
  }
  const unified = raw.replaceAll("\\", "/");
  if (unified.startsWith("/")) {
    throw new PathError("absolute", `path must be relative, got absolute path ${shown}`);
  }
  const trimmed = unified.replace(/\/+$/, "");
  if (trimmed === "")
    throw new PathError("empty", "path is empty");
  for (const seg of trimmed.split("/")) {
    if (seg === "" || seg === ".") {
      throw new PathError("degenerate_segment", `path contains an empty or \`.\` segment: ${shown}`);
    }
    if (seg === "..") {
      throw new PathError("parent_segment", `path contains a parent-directory segment: ${shown}`);
    }
  }
  if (options.onWarning)
    for (const warning of windowsNames(trimmed))
      options.onWarning(warning);
  return trimmed;
}

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/resolve.js
import { posix as posix3, win32 as win322 } from "node:path";
var WINDOWS = process.platform === "win32";
var platformPath = WINDOWS ? win322 : posix3;
var MAX_LINK_HOPS = 40;
var CALLS_PER_HOP = 32;
var CALLS_PER_PART = 4;
var OUT_OF_CALLS = Symbol("out of resolver calls");
var NOT_CANONICAL = Symbol("resolver answer is not canonical");
function existingPrefix(resolver, path) {
  const calls = {
    resolver,
    left: CALLS_PER_HOP * (MAX_LINK_HOPS + 1) + CALLS_PER_PART * parts(path).length
  };
  try {
    return walk2(calls, path, 0);
  } catch (error) {
    if (error === OUT_OF_CALLS)
      return null;
    if (error === NOT_CANONICAL)
      return "";
    throw error;
  }
}
function walk2(calls, path, hops) {
  const folded = WINDOWS ? foldText(path) : path;
  const all = parts(folded);
  const rooted = split(folded).root !== "";
  const lastDotDot = all.lastIndexOf("..");
  let base = "";
  let real = false;
  let i = 0;
  for (;; ) {
    const [n, found] = deepestExisting(calls, base, all, i, i === 0);
    if (found !== null) {
      base = found;
      real = true;
    }
    i += n;
    const name = all[i];
    if (real && name !== undefined && name !== "..") {
      const target = tryReadlink(calls, joinPath(base, name));
      if (target !== null) {
        if (hops === MAX_LINK_HOPS)
          return null;
        const start = split(target).root !== "" ? target : joinPath(base, target);
        return walk2(calls, all.slice(i + 1).reduce(joinPath, start), hops + 1);
      }
    }
    if (lastDotDot < i)
      return all.slice(i).reduce(joinPath, base);
    let { root, segs: out } = split(base);
    let missing = 0;
    for (;; ) {
      const seg = all[i++];
      if (seg === undefined)
        return format(root, out);
      if (rooted && i === 1)
        root = seg;
      else if (seg === "..") {
        out.pop();
        missing = Math.max(missing - 1, 0);
        if (missing === 0)
          break;
      } else if (seg !== ".") {
        missing++;
        out.push(seg);
      }
    }
    base = format(root, out);
  }
}
function deepestExisting(calls, base, all, i, whole) {
  const probe = (n) => tryRealpath(calls, all.slice(i, i + n).reduce(joinPath, base));
  const rest = all.length - i;
  if (whole) {
    const r = probe(rest);
    if (r !== null)
      return [rest, r];
  }
  let found = 0;
  let real = null;
  let missing = whole ? rest : rest + 1;
  let step = 1;
  while (found + step < missing) {
    const r = probe(found + step);
    if (r === null)
      missing = found + step;
    else
      [found, real, step] = [found + step, r, step * 2];
  }
  while (missing - found > 1) {
    const mid = found + missing >> 1;
    const r = probe(mid);
    if (r === null)
      missing = mid;
    else
      [found, real] = [mid, r];
  }
  return [found, real];
}
function slash(path) {
  return WINDOWS ? path.replaceAll("\\", "/") : path;
}
function native(path) {
  return WINDOWS ? path.replaceAll("/", "\\") : path;
}
function isAbsolutePath(path) {
  if (!WINDOWS)
    return path.startsWith("/");
  const { root } = win322.parse(path);
  return /^[A-Za-z]:[\\/]$/.test(root) || /^[\\/]{2}[^\\/]+[\\/][^\\/]/.test(root);
}
var BARE_DRIVE = /^[A-Za-z]:$/;
function split(path) {
  if (!WINDOWS) {
    const { absolute, segs } = components(path);
    return { root: absolute ? "/" : "", segs };
  }
  const p = slash(path);
  let root = win322.parse(p).root;
  if (root !== "" && !root.endsWith("/") && !BARE_DRIVE.test(root))
    root += "/";
  const { segs } = components(p.slice(root.length));
  return { root, segs: root === "" ? segs : segs.filter((seg) => seg !== ".") };
}
function parts(path) {
  const { root, segs } = split(path);
  return root === "" ? segs : [root, ...segs];
}
function format(root, segs) {
  return root + segs.join("/");
}
function under(path, base) {
  const p = split(path);
  const b = split(base);
  const sameRoot = WINDOWS ? p.root.toUpperCase() === b.root.toUpperCase() : p.root === b.root;
  return sameRoot && b.segs.length <= p.segs.length && b.segs.every((seg, i) => p.segs[i] === seg);
}
function foldText(path) {
  const { root, segs } = split(path);
  const out = [];
  for (const seg of segs) {
    const last = out.at(-1);
    if (seg !== "..")
      out.push(seg);
    else if (last === ".")
      out[out.length - 1] = "..";
    else if (last !== undefined && last !== "..")
      out.pop();
    else if (root === "" || BARE_DRIVE.test(root))
      out.push("..");
  }
  return format(root, out);
}
function joinPath(base, rel) {
  if (base === "")
    return rel;
  return base.endsWith("/") || WINDOWS && BARE_DRIVE.test(base) ? base + rel : `${base}/${rel}`;
}
function spend(calls) {
  if (calls.left <= 0)
    throw OUT_OF_CALLS;
  calls.left--;
  return calls.resolver;
}
function tryReadlink(calls, path) {
  const resolver = spend(calls);
  try {
    return slash(resolver.readlink(path));
  } catch {
    return null;
  }
}
function tryRealpath(calls, path) {
  if (path === "")
    return null;
  const resolver = spend(calls);
  let real;
  try {
    real = slash(resolver.realpath(path));
  } catch {
    return null;
  }
  if (!canonical(real))
    throw NOT_CANONICAL;
  return real;
}
function canonical(path) {
  if (!isAbsolutePath(path))
    return false;
  const rest = path.slice(split(path).root.length).split("/");
  return !rest.some((seg) => seg === "." || seg === "..");
}

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/guard.js
class PathGuard {
  #resolver;
  #onWarning;
  constructor(resolver, options = {}) {
    this.#resolver = resolver;
    this.#onWarning = options.onWarning;
  }
  resolve(root, raw) {
    checkRoot(root, "root");
    const rel = validateRelative(raw);
    const warnings = windowsNames(rel);
    const first = warnings[0];
    if (WINDOWS && first !== undefined) {
      const what = first.kind === "reserved_name" ? "a reserved device name" : "an alternate data stream";
      throw new PathError(first.kind, `path names ${what} on Windows: ${JSON.stringify(first.segment)} in ${JSON.stringify(raw)}`);
    }
    const joined = native(joinPath(slash(root), rel));
    const realRoot = existingPrefix(this.#resolver, root);
    const real = existingPrefix(this.#resolver, joined);
    if (realRoot === null || real === null) {
      throw new PathError("unresolvable", `cannot resolve ${JSON.stringify(raw)} under ${JSON.stringify(root)}: more than ${MAX_LINK_HOPS} links, or too many resolver calls`);
    }
    if (!isAbsolutePath(realRoot) || !under(real, realRoot)) {
      throw new PathError("escapes", `path escapes the root: ${JSON.stringify(raw)} resolves outside ${JSON.stringify(native(realRoot))}`);
    }
    if (this.#onWarning)
      for (const warning of warnings)
        this.#onWarning(warning);
    return joined;
  }
  tryResolve(root, raw) {
    try {
      return this.resolve(root, raw);
    } catch (error) {
      if (error instanceof PathError)
        return null;
      throw error;
    }
  }
  contains(outer, inner) {
    checkRoot(outer, "outer");
    checkAbsolute(inner, "inner");
    const realOuter = existingPrefix(this.#resolver, outer);
    const realInner = existingPrefix(this.#resolver, inner);
    return realOuter !== null && realInner !== null && isAbsolutePath(realOuter) && under(realInner, realOuter);
  }
  realPath(absPath) {
    checkAbsolute(absPath, "path");
    const found = existingPrefix(this.#resolver, absPath);
    return found !== null && isAbsolutePath(found) ? native(found) : platformPath.resolve(absPath);
  }
}
function checkRoot(root, what) {
  if (root === "")
    throw new PathError("empty_root", `${what} is empty`);
  checkAbsolute(root, what);
}
function checkAbsolute(path, what) {
  if (!isAbsolutePath(path)) {
    throw new PathError("not_absolute", `${what} must be absolute, got ${JSON.stringify(path)}`);
  }
}

// ../../../../@osdlc+path-guard@0.3.1/node_modules/@osdlc/path-guard/dist/node.js
var nodeResolver = {
  realpath(path) {
    if (path === "")
      throw fsError("ENOENT", path);
    if (WINDOWS)
      return realpathSync4.native(path);
    const { absolute, segs } = components(path);
    let current = absolute ? "/" : ".";
    for (const seg of segs) {
      if (seg === "..") {
        const real = realpathSync4(current);
        if (!statSync5(real).isDirectory())
          throw fsError("ENOTDIR", current);
        current = posix4.dirname(real);
      } else
        current = joinPath(current, seg);
    }
    return realpathSync4(current);
  },
  readlink: (path) => readlinkSync2(path)
};
var nodeGuard = new PathGuard(nodeResolver);
function fsError(code, path) {
  return Object.assign(new Error(`${code}: ${path}`), { code });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/checkout.js
var MAX_BYTES = 400000;
var classify = createGroupClassifier();
function groupOf(path) {
  return classify({ path, category: detectLanguage(path)?.category ?? null });
}

class Checkout {
  cwd;
  git;
  listed;
  cache = new Map;
  root;
  constructor(cwd, git) {
    this.cwd = cwd;
    this.git = git;
    this.root = resolve7(cwd);
  }
  get files() {
    if (this.listed === undefined) {
      this.listed = [
        ...new Set(this.git.lsFiles({ cached: true, others: true, excludeStandard: true }))
      ].sort();
    }
    return this.listed;
  }
  read(path) {
    if (this.cache.has(path))
      return this.cache.get(path);
    let text = null;
    try {
      const full = join10(this.root, path);
      const stat = lstatSync2(full);
      if (stat.isFile() && stat.size <= MAX_BYTES && nodeGuard.contains(this.root, full)) {
        text = readFileSync5(full, "utf8");
      }
    } catch {}
    this.cache.set(path, text);
    return text;
  }
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/files.js
function dropReason(row) {
  if (row.group === "generated" || row.group === "vendored")
    return row.group;
  return row.category === "formatting" ? "formatting-only" : null;
}
var byPath = (a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
function splitFiles(report) {
  const kept = [];
  const dropped = [];
  for (const row of report.fileList) {
    const reason = dropReason(row);
    if (reason !== null)
      dropped.push({ path: row.path, reason });
    else {
      kept.push({
        path: row.path,
        status: row.status,
        group: row.group,
        category: row.category,
        language: row.language,
        added: row.added,
        removed: row.removed
      });
    }
  }
  return { kept: kept.sort(byPath), dropped: dropped.sort(byPath) };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/ast.js
var newlines = new WeakMap;
function lineAt(sf, pos) {
  let ends = newlines.get(sf);
  if (ends === undefined) {
    ends = [];
    for (let i = sf.text.indexOf(`
`);i >= 0; i = sf.text.indexOf(`
`, i + 1))
      ends.push(i);
    newlines.set(sf, ends);
  }
  let lo = 0;
  let hi = ends.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (ends[mid] < pos)
      lo = mid + 1;
    else
      hi = mid;
  }
  return lo + 1;
}
function functionsOf(ts, sf) {
  const out = [];
  const visit = (node) => {
    const info = describe3(ts, sf, node);
    if (info !== null)
      out.push(info);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}
function describe3(ts, sf, node) {
  let name = null;
  let moduleLevel = false;
  if (ts.isFunctionDeclaration(node)) {
    if (node.body === undefined)
      return null;
    name = node.name?.text ?? "default";
    moduleLevel = ts.isSourceFile(node.parent);
  } else if (ts.isMethodDeclaration(node) || ts.isConstructorDeclaration(node)) {
    if (node.body === undefined)
      return null;
    name = ts.isConstructorDeclaration(node) ? "constructor" : propertyName(ts, node.name);
  } else if (ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node)) {
    if (node.body === undefined)
      return null;
    name = propertyName(ts, node.name);
  } else if (ts.isFunctionExpression(node) || ts.isArrowFunction(node)) {
    const p = node.parent;
    if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) {
      name = p.name.text;
      moduleLevel = ts.isSourceFile(p.parent.parent.parent);
    } else if (ts.isPropertyAssignment(p))
      name = propertyName(ts, p.name);
    else if (ts.isFunctionExpression(node) && node.name !== undefined)
      name = node.name.text;
  } else
    return null;
  return {
    name: name ?? "(anonymous)",
    start: lineAt(sf, node.getStart(sf)),
    end: lineAt(sf, node.getEnd()),
    moduleLevel,
    node
  };
}
function propertyName(ts, n) {
  return ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isPrivateIdentifier(n) ? n.text : null;
}
function hasModifier(ts, node, kind) {
  return ts.canHaveModifiers(node) && (ts.getModifiers(node) ?? []).some((m) => m.kind === kind);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/flags/long-function.js
function longFunctions(cx) {
  const { longFunctionLines, longFunctionAddedShare } = cx.thresholds;
  const out = [];
  for (const file of cx.files) {
    if (file.group === "tests")
      continue;
    const text = cx.readHead(file.path);
    if (text === null)
      continue;
    for (const fn of functionsOf(cx.ts, parseSource(cx.ts, file.path, text))) {
      const lines = fn.end - fn.start + 1;
      if (lines < longFunctionLines)
        continue;
      let added = 0;
      for (const n of file.added)
        if (n >= fn.start && n <= fn.end)
          added += 1;
      const addedShare = added / lines;
      if (addedShare <= longFunctionAddedShare)
        continue;
      out.push({
        kind: "long-function",
        basis: "measured",
        path: file.path,
        line: fn.start,
        detail: `${fn.name} is ${lines} lines and ${Math.round(addedShare * 100)}% of them are added`,
        measurements: { name: fn.name, lines, addedShare: Math.round(addedShare * 100) / 100 }
      });
    }
  }
  return out;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/flags/test-only-export.js
import { posix as posix5 } from "node:path";
var SCANNED = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs|vue|svelte|astro)$/;
var COMPONENT = /\.(?:vue|svelte|astro)$/;
function componentScript(path, text) {
  const parts = [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (path.endsWith(".astro")) {
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
    if (front !== null)
      parts.unshift(front[1]);
  }
  return parts.join(`
`);
}
function exportsOf(cx, sf) {
  const { ts } = cx;
  const out = [];
  const at = (n) => lineAt(sf, n.getStart(sf));
  for (const st of sf.statements) {
    if (ts.isExportDeclaration(st)) {
      if (st.moduleSpecifier !== undefined)
        continue;
      if (st.exportClause !== undefined && ts.isNamedExports(st.exportClause)) {
        for (const el of st.exportClause.elements)
          out.push({ name: el.name.text, line: at(el) });
      }
    } else if (!hasModifier(ts, st, ts.SyntaxKind.ExportKeyword) || hasModifier(ts, st, ts.SyntaxKind.DefaultKeyword)) {
      continue;
    } else if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        if (ts.isIdentifier(d.name))
          out.push({ name: d.name.text, line: at(d.name) });
      }
    } else if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st) || ts.isEnumDeclaration(st)) && st.name !== undefined) {
      out.push({ name: st.name.text, line: at(st.name) });
    }
  }
  return out;
}
function resolvesTo(importer, spec, target) {
  if (!spec.startsWith("."))
    return false;
  const strip = (p) => p.replace(/\.(?:d\.)?(?:[cm]?[jt]sx?)$/, "");
  const want = posix5.normalize(posix5.join(posix5.dirname(importer), spec));
  const have = strip(target);
  return strip(want) === have || posix5.join(want, "index") === have || want === have;
}
function importedNames(cx, path, text, target) {
  const { ts } = cx;
  const names = [];
  for (const st of parseSource(cx.ts, path, text).statements) {
    if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
      if (!resolvesTo(path, st.moduleSpecifier.text, target))
        continue;
      const clause = st.importClause;
      if (clause?.namedBindings === undefined)
        continue;
      if (ts.isNamespaceImport(clause.namedBindings))
        names.push("*");
      else
        for (const el of clause.namedBindings.elements)
          names.push((el.propertyName ?? el.name).text);
    } else if (ts.isExportDeclaration(st) && st.moduleSpecifier !== undefined && ts.isStringLiteral(st.moduleSpecifier) && resolvesTo(path, st.moduleSpecifier.text, target)) {
      const clause = st.exportClause;
      if (clause !== undefined && ts.isNamedExports(clause)) {
        for (const el of clause.elements)
          names.push((el.propertyName ?? el.name).text);
      } else
        names.push("*");
    }
  }
  return names;
}
function testOnlyExports(cx) {
  const out = [];
  for (const file of cx.files) {
    if (file.group !== "source" || posix5.basename(file.path).startsWith("index."))
      continue;
    const text = cx.readHead(file.path);
    if (text === null)
      continue;
    const baseText = cx.readBase(file.path);
    const existing = new Set(baseText === null ? [] : exportsOf(cx, parseSource(cx.ts, file.path, baseText)).map((e) => e.name));
    const seen = new Set;
    const added = exportsOf(cx, parseSource(cx.ts, file.path, text)).filter((e) => {
      if (seen.has(e.name))
        return false;
      seen.add(e.name);
      return file.added.has(e.line) && !existing.has(e.name);
    });
    if (added.length === 0)
      continue;
    const stem = posix5.basename(file.path).replace(/\.[^.]+$/, "");
    const importers = new Map;
    for (const path of cx.checkout.files) {
      if (path === file.path || !SCANNED.test(path))
        continue;
      const read = cx.checkout.read(path);
      if (read === null || !read.includes(stem))
        continue;
      const src = COMPONENT.test(path) ? componentScript(path, read) : read;
      for (const name of importedNames(cx, path, src, file.path)) {
        const set = importers.get(name) ?? new Set;
        set.add(path);
        importers.set(name, set);
      }
    }
    for (const e of added) {
      const who = [
        ...new Set([...importers.get(e.name) ?? [], ...importers.get("*") ?? []])
      ].sort();
      if (who.length === 0 || !who.every((p) => groupOf(p) === "tests"))
        continue;
      out.push({
        kind: "test-only-export",
        basis: "heuristic",
        path: file.path,
        line: e.line,
        detail: `${e.name} is exported but only test files import it (${who.join(", ")})`,
        measurements: { name: e.name, importers: who }
      });
    }
  }
  return out;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/flags/index.js
var NOT_FIRST_PARTY = /(?:^|\/)(?:dist|fixtures|vendored)\//;
function raiseFlags(input) {
  try {
    return raise(input);
  } catch (e) {
    return { flags: [], notes: [`the flags could not be computed: ${e.message}`] };
  }
}
function raise(input) {
  const ts = loadTypeScript(input.checkout.cwd);
  if (ts === null) {
    return {
      flags: [],
      notes: ["the typescript compiler API was not found, so no flag could be computed"]
    };
  }
  const files = input.kept.filter((f) => f.status !== "deleted" && isTsSource(f.path) && !NOT_FIRST_PARTY.test(f.path)).map((f) => ({
    path: f.path,
    group: f.group,
    added: new Set(input.addedAt.get(f.path) ?? [])
  }));
  const flags = files.flatMap((file) => {
    const cx = {
      ts,
      thresholds: input.thresholds,
      checkout: input.checkout,
      files: [file],
      readHead: input.readHead,
      readBase: input.readBase
    };
    return withParseMemo(() => [...longFunctions(cx), ...testOnlyExports(cx)]);
  }).map((f) => ({ ...f, group: input.groupOf.get(f.path) ?? "" }));
  flags.sort((a, b) => byPath(a, b) || a.line - b.line || (a.kind < b.kind ? -1 : 1));
  const unread = files.filter((f) => input.tooLarge.has(f.path)).map((f) => f.path);
  const notes = unread.length === 0 ? [] : [`too large to read, so the flags skipped them or saw one side only: ${unread.join(", ")}`];
  return { flags, notes };
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/split.js
function splitEven(items, limit) {
  if (limit <= 0 || items.length <= limit)
    return [[...items]];
  const count = Math.ceil(items.length / limit);
  const base = Math.floor(items.length / count);
  const extra = items.length % count;
  const slices = [];
  let at = 0;
  for (let i = 0;i < count; i += 1) {
    const size = base + (i < extra ? 1 : 0);
    slices.push(items.slice(at, at + size));
    at += size;
  }
  return slices;
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/groups.js
var PACKAGE_MARKERS = new Set([
  "package.json",
  "Cargo.toml",
  "pyproject.toml",
  "go.mod",
  "deno.json",
  "pom.xml",
  "build.gradle",
  "build.gradle.kts",
  "setup.py",
  "Gemfile",
  "composer.json",
  "Package.swift",
  "mix.exs",
  "pubspec.yaml"
]);
var REPO_ROOT = ".";
function packageRoots(paths) {
  const roots = new Set;
  for (const p of paths) {
    const i = p.lastIndexOf("/");
    if (PACKAGE_MARKERS.has(p.slice(i + 1)))
      roots.add(i < 0 ? REPO_ROOT : p.slice(0, i));
  }
  return roots;
}
function nearestRoot(path, roots) {
  let dir = path.lastIndexOf("/") < 0 ? "" : path.slice(0, path.lastIndexOf("/"));
  while (dir !== "") {
    if (roots.has(dir))
      return dir;
    const i = dir.lastIndexOf("/");
    dir = i < 0 ? "" : dir.slice(0, i);
  }
  return REPO_ROOT;
}
var byRoot = (a, b) => {
  if (a === b)
    return 0;
  if (a === REPO_ROOT)
    return -1;
  if (b === REPO_ROOT)
    return 1;
  return a < b ? -1 : 1;
};
function buildGroups(kept, roots, limit) {
  const rootOf = new Map;
  for (const f of kept) {
    const root = nearestRoot(f.path, roots);
    const list = rootOf.get(root);
    if (list === undefined)
      rootOf.set(root, [f]);
    else
      list.push(f);
  }
  const pieces = [];
  for (const root of [...rootOf.keys()].sort(byRoot)) {
    for (const slice of splitEven(rootOf.get(root).sort(byPath), limit)) {
      const last = pieces.at(-1);
      if (limit > 0 && last !== undefined && last.files.length + slice.length <= limit) {
        last.roots.push(root);
        last.files.push(...slice);
      } else
        pieces.push({ roots: [root], files: [...slice] });
    }
  }
  return pieces.map((p, i) => ({
    id: `g${i + 1}`,
    roots: [...new Set(p.roots)],
    files: p.files.map((f) => f.path),
    lines: p.files.reduce((n, f) => n + f.added + f.removed, 0)
  }));
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/schema.js
var DROP_REASONS = ["generated", "vendored", "formatting-only"];
var FLAG_KINDS = ["long-function", "test-only-export"];
var thresholdsSchema = object({
  longFunctionLines: number2().describe("A function this long or longer can be flagged."),
  longFunctionAddedShare: number2().describe("...when MORE than this share of its lines is added in this change."),
  groupSize: number2().describe("Files per group before a package group is split; 0 is off.")
});
var prepManifestSchema = object({
  schema: literal(2),
  change: diffReportSchema.shape.change.describe("The change as code-stats resolved it. `head` is null for the working tree."),
  coverage: array(literal("ts")).describe("Languages the flags cover. A language not listed has no flags, which is not clean."),
  thresholds: thresholdsSchema,
  files: object({
    kept: array(object({
      path: string2(),
      status: _enum(FILE_STATUSES),
      group: _enum(FILE_GROUPS).describe("The file's code-stats group."),
      category: _enum(CHANGE_CATEGORIES).describe("The file's code-stats change category; `comments` marks a file whose change is only comments."),
      language: string2().nullable().describe("Null for a file of no known language."),
      added: number2(),
      removed: number2()
    })),
    dropped: array(object({
      path: string2(),
      reason: _enum(DROP_REASONS).describe("`generated` and `vendored` are the code-stats groups (lockfiles are generated); `formatting-only` its `formatting` category.")
    }))
  }),
  groups: array(object({
    id: string2(),
    roots: array(string2()).describe("The package roots this group holds (a directory with a manifest file; `.` is the repo root). One entry unless small groups were packed together."),
    files: array(string2()),
    lines: number2().describe("Added plus removed lines across the group.")
  })),
  flags: array(object({
    kind: _enum(FLAG_KINDS),
    basis: _enum(["measured", "heuristic"]),
    path: string2(),
    line: number2(),
    group: string2(),
    detail: string2(),
    measurements: record(string2(), json())
  })),
  notes: array(string2()).describe("Any check that could not run, and why.")
});

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/prep/run.js
var DEFAULT_THRESHOLDS = {
  longFunctionLines: 90,
  longFunctionAddedShare: 0.5,
  groupSize: 12
};
var textOf4 = (content) => content?.kind === "text" ? content.text : null;
function runPrep(args, env) {
  const thresholds = { ...DEFAULT_THRESHOLDS, ...args.thresholds };
  const spec = changeSpecFrom(args);
  let manifest;
  try {
    const { repo, change, files: diff, report, texts } = measureChange(spec, {
      cwd: args.cwd,
      runners: env,
      analysis: false,
      requireCommits: true
    });
    const { git, root: cwd } = repo;
    const checkout = new Checkout(cwd, git);
    const files = splitFiles(report);
    const headPaths = change.head === null ? checkout.files.filter((p) => existsSync5(join11(cwd, p))) : git.lsTree(change.head, { recursive: true }).map((e) => e.path);
    const groups = buildGroups(files.kept, packageRoots(headPaths), thresholds.groupSize);
    const diffOf = new Map(diff.map((f) => [f.path, f]));
    const baseOf = (path) => {
      const f = diffOf.get(path);
      return f === undefined || f.status === "added" ? undefined : texts.base.get(f.oldPath ?? path);
    };
    const { flags, notes } = raiseFlags({
      thresholds,
      checkout,
      kept: files.kept,
      addedAt: new Map(diff.map((f) => [f.path, f.added.map((l) => l.at)])),
      groupOf: new Map(groups.flatMap((s) => s.files.map((p) => [p, s.id]))),
      readHead: (path) => textOf4(texts.head.get(path)),
      readBase: (path) => textOf4(baseOf(path)),
      tooLarge: new Set(files.kept.filter((f) => [texts.head.get(f.path), baseOf(f.path)].some((c) => c?.kind === "too-large")).map((f) => f.path))
    });
    manifest = { schema: 2, change, coverage: ["ts"], thresholds, files, groups, flags, notes };
  } catch (e) {
    if (e instanceof CodeStatsError)
      throw e;
    const failed = commandFailedOf(e);
    if (failed !== null) {
      throw new CodeStatsError(`could not read the repository: ${failed.detail.trim().split(`
`)[0]}`, { cause: e });
    }
    throw e;
  }
  return prepManifestSchema.parse(manifest);
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/prep.js
function prNumber(raw) {
  try {
    const spec = parseChangeSpec(raw);
    return spec.kind === "pr" ? spec.number : null;
  } catch {
    return null;
  }
}
var bad = (message) => new CodeStatsError(message, { kind: "bad-input" });
function prepCommand(runners) {
  return defineCommand({
    summary: "A JSON manifest of a change for review: files, groups, flags.",
    positionals: [{ name: "pr", help: "PR number to prep. Omit to prep the current branch." }],
    flags: {
      base: {
        kind: "string",
        valueName: "ref",
        help: "Ref to diff against (`<ref>...HEAD`). Default: the remote's default branch (`origin/HEAD`), else `origin/main`. Not with a PR. With --worktree: the merge base of <ref> and HEAD against the working tree."
      },
      head: {
        kind: "string",
        valueName: "ref",
        help: "With --base: exactly `<base>..<head>` (two-dot) instead of the branch."
      },
      worktree: {
        kind: "boolean",
        help: "Prep the working tree, untracked files included: against HEAD, or with --base against its merge base with HEAD."
      },
      groupSize: {
        kind: "string",
        valueName: "n",
        help: "Files per group before a package group is split. Default 12; 0 turns splitting off."
      }
    },
    examples: [
      "prep 123",
      "prep --base origin/main",
      "prep --base v1 --head v2",
      "prep --worktree"
    ],
    output: prepManifestSchema,
    run: ({ flags, positionals: [raw] }, ctx) => guarded(() => {
      const pr = raw === undefined ? null : prNumber(raw);
      if (raw !== undefined && pr === null)
        throw bad(`not a PR number: '${raw}'`);
      for (const name of ["base", "head"]) {
        if (flags[name]?.startsWith("-"))
          throw bad(`--${name} must not start with '-'`);
      }
      let groupSize;
      if (flags.groupSize !== undefined) {
        groupSize = Number(flags.groupSize);
        if (!/^\d+$/.test(flags.groupSize) || !Number.isSafeInteger(groupSize)) {
          throw bad("--group-size must be a whole number, 0 or more");
        }
      }
      return runPrep({
        cwd: ctx.cwd,
        pr,
        base: flags.base ?? null,
        head: flags.head ?? null,
        worktree: flags.worktree,
        ...groupSize === undefined ? {} : { thresholds: { groupSize } }
      }, { git: runners.git ?? spawnRunner("git"), gh: runners.gh ?? spawnRunner("gh") });
    }),
    text: textOf3
  });
}

// ../../../../@osdlc+code-stats@0.2.2+01f20540a953d855/node_modules/@osdlc/code-stats/dist/cli/main.js
function createApp(runners = {}) {
  return defineApp({
    name: "code-stats",
    version: VERSION,
    summary: "Lines of source by kind for a tree, a change, or two changes side by side.",
    commands: {
      count: countCommand(runners),
      diff: diffCommand(runners),
      compare: compareCommand(runners),
      describe: describeCommand(runners),
      prep: prepCommand(runners)
    }
  });
}
var app = createApp();

// ../../../../../../scripts/pr-stats-entry.ts
await runMain(app.main, { name: app.name, version: app.version });
