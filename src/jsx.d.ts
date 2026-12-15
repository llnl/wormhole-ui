// Components take their JSX attribute types from their `attrs` property (see
// views/Component.ts). The rest of the JSX namespace comes from @types/mithril,
// whose attribute types carry an index signature, so a misspelled attribute
// name is not an error, on elements or components.
declare namespace JSX {
  interface ElementAttributesProperty {
    attrs: object;
  }
}
