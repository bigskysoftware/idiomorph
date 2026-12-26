export type ConfigHead = {
    style?: "merge" | "append" | "morph" | "none";
    shouldPreserve?: (arg0: Element) => boolean;
    shouldReAppend?: (arg0: Element) => boolean;
    shouldRemove?: (arg0: Element) => (boolean | void);
    afterHeadMorphed?: (arg0: Element, arg1: {
        added: Node[];
        kept: Element[];
        removed: Element[];
    }) => void;
};
/**
 * The `before*` callbacks cancel the operation only by returning `false`;
 * any other return value, including none, lets it proceed.
 */
export type ConfigCallbacks = {
    beforeNodeAdded?: (arg0: Node) => (boolean | void);
    afterNodeAdded?: (arg0: Node) => void;
    beforeNodeMorphed?: (arg0: Node, arg1: Node) => (boolean | void);
    afterNodeMorphed?: (arg0: Node, arg1: Node) => void;
    beforeNodeRemoved?: (arg0: Node) => (boolean | void);
    afterNodeRemoved?: (arg0: Node) => void;
    beforeAttributeUpdated?: (arg0: string, arg1: Element, arg2: "update" | "remove") => (boolean | void);
};
export type Config = {
    morphStyle?: "outerHTML" | "innerHTML";
    ignoreActive?: boolean;
    ignoreActiveValue?: boolean;
    restoreFocus?: boolean;
    callbacks?: ConfigCallbacks;
    head?: ConfigHead;
};
export type NoOp = () => void;
export type ConfigHeadInternal = {
    style: "merge" | "append" | "morph" | "none";
    shouldPreserve: ((arg0: Element) => boolean) | NoOp;
    shouldReAppend: ((arg0: Element) => boolean) | NoOp;
    shouldRemove: ((arg0: Element) => (boolean | void)) | NoOp;
    afterHeadMorphed: ((arg0: Element, arg1: {
        added: Node[];
        kept: Element[];
        removed: Element[];
    }) => void) | NoOp;
};
export type ConfigCallbacksInternal = {
    beforeNodeAdded: ((arg0: Node) => (boolean | void)) | NoOp;
    afterNodeAdded: ((arg0: Node) => void) | NoOp;
    beforeNodeMorphed: ((arg0: Node, arg1: Node) => (boolean | void)) | NoOp;
    afterNodeMorphed: ((arg0: Node, arg1: Node) => void) | NoOp;
    beforeNodeRemoved: ((arg0: Node) => (boolean | void)) | NoOp;
    afterNodeRemoved: ((arg0: Node) => void) | NoOp;
    beforeAttributeUpdated: ((arg0: string, arg1: Element, arg2: "update" | "remove") => (boolean | void)) | NoOp;
};
export type ConfigInternal = {
    morphStyle: "outerHTML" | "innerHTML";
    ignoreActive?: boolean;
    ignoreActiveValue?: boolean;
    restoreFocus?: boolean;
    callbacks: ConfigCallbacksInternal;
    head: ConfigHeadInternal;
};
export type IdElement = {
    elt: Element;
    id: string;
};
export type IdSets = {
    persistentElements: Map<string, Element>;
    idMap: Map<Node, Set<string>>;
};
export type Morph = (oldNode: Node, newContent: Node | HTMLCollection | Node[] | string | null, config?: Config) => Node[];
/**
 * @typedef {object} ConfigHead
 *
 * @property {'merge' | 'append' | 'morph' | 'none'} [style]
 * @property {function(Element): boolean} [shouldPreserve]
 * @property {function(Element): boolean} [shouldReAppend]
 * @property {function(Element): (boolean | void)} [shouldRemove]
 * @property {function(Element, {added: Node[], kept: Element[], removed: Element[]}): void} [afterHeadMorphed]
 */
/**
 * @typedef {object} ConfigCallbacks
 *
 * The `before*` callbacks cancel the operation only by returning `false`;
 * any other return value, including none, lets it proceed.
 *
 * @property {function(Node): (boolean | void)} [beforeNodeAdded]
 * @property {function(Node): void} [afterNodeAdded]
 * @property {function(Node, Node): (boolean | void)} [beforeNodeMorphed]
 * @property {function(Node, Node): void} [afterNodeMorphed]
 * @property {function(Node): (boolean | void)} [beforeNodeRemoved]
 * @property {function(Node): void} [afterNodeRemoved]
 * @property {function(string, Element, "update" | "remove"): (boolean | void)} [beforeAttributeUpdated]
 */
/**
 * @typedef {object} Config
 *
 * @property {'outerHTML' | 'innerHTML'} [morphStyle]
 * @property {boolean} [ignoreActive]
 * @property {boolean} [ignoreActiveValue]
 * @property {boolean} [restoreFocus]
 * @property {ConfigCallbacks} [callbacks]
 * @property {ConfigHead} [head]
 */
/**
 * @callback NoOp
 *
 * @returns {void}
 */
/**
 * @typedef {object} ConfigHeadInternal
 *
 * @property {'merge' | 'append' | 'morph' | 'none'} style
 * @property {(function(Element): boolean) | NoOp} shouldPreserve
 * @property {(function(Element): boolean) | NoOp} shouldReAppend
 * @property {(function(Element): (boolean | void)) | NoOp} shouldRemove
 * @property {(function(Element, {added: Node[], kept: Element[], removed: Element[]}): void) | NoOp} afterHeadMorphed
 */
/**
 * @typedef {object} ConfigCallbacksInternal
 *
 * @property {(function(Node): (boolean | void)) | NoOp} beforeNodeAdded
 * @property {(function(Node): void) | NoOp} afterNodeAdded
 * @property {(function(Node, Node): (boolean | void)) | NoOp} beforeNodeMorphed
 * @property {(function(Node, Node): void) | NoOp} afterNodeMorphed
 * @property {(function(Node): (boolean | void)) | NoOp} beforeNodeRemoved
 * @property {(function(Node): void) | NoOp} afterNodeRemoved
 * @property {(function(string, Element, "update" | "remove"): (boolean | void)) | NoOp} beforeAttributeUpdated
 */
/**
 * @typedef {object} ConfigInternal
 *
 * @property {'outerHTML' | 'innerHTML'} morphStyle
 * @property {boolean} [ignoreActive]
 * @property {boolean} [ignoreActiveValue]
 * @property {boolean} [restoreFocus]
 * @property {ConfigCallbacksInternal} callbacks
 * @property {ConfigHeadInternal} head
 */
/**
 * @typedef {Object} IdElement
 * @property {Element} elt
 * @property {string} id
 */
/**
 * @typedef {Object} IdSets
 * @property {Map<string, Element>} persistentElements
 * @property {Map<Node, Set<string>>} idMap
 */
/**
 * @callback Morph
 *
 * @param {Node} oldNode
 * @param {Node | HTMLCollection | Node[] | string | null} newContent
 * @param {Config} [config]
 * @returns {Node[]}
 */
/**
 *
 * @type {{defaults: ConfigInternal, morph: Morph}}
 */
export var Idiomorph: {
    defaults: ConfigInternal;
    morph: Morph;
};
