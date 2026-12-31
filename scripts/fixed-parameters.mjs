/** A rest tuple declares positional arguments even when they are destructured. */
function slots(parameter) {
  if (parameter.type !== 'RestElement') return 1
  const tuple = parameter.typeAnnotation?.typeAnnotation
  if (tuple?.type === 'TSTupleType') return tuple.elementTypes.length
  if (parameter.argument.type === 'ArrayPattern') return parameter.argument.elements.length
  return 1
}

export const fixedParameters = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      arity: 'This signature accepts {{count}} positional parameters. Group related values.',
    },
  },
  create(context) {
    function inspect(node) {
      // The core max-params rule already checks signatures without a tuple.
      if (node.params.at(-1)?.type !== 'RestElement') return
      const count = node.params.reduce((n, param) => n + slots(param), 0)
      if (count > 3) context.report({ node, messageId: 'arity', data: { count } })
    }

    return {
      FunctionDeclaration: inspect,
      FunctionExpression: inspect,
      ArrowFunctionExpression: inspect,
    }
  },
}
