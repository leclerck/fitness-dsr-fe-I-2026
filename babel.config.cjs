/**
 * Configuración de Babel para el proyecto.
 * Ya que en este proyecto se utilizan import.meta, VITE_* y process.env,
 * es necesario transformar el código para que Jest pueda usarlos.
 */
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [
    function replaceImportMeta({ types: t }) {
      return {
        name: 'reemplazar-import-meta-para-jest',
        visitor: {
          MetaProperty(path) {
            if (
              t.isIdentifier(path.node.meta, { name: 'import' }) &&
              t.isIdentifier(path.node.property, { name: 'meta' })
            ) {
              path.replaceWith(
                t.objectExpression([
                  t.objectProperty(
                    t.identifier('env'),
                    t.memberExpression(t.identifier('process'), t.identifier('env')),
                  ),
                  t.objectProperty(t.identifier('hot'), t.identifier('undefined')),
                  t.objectProperty(
                    t.identifier('url'),
                    t.stringLiteral('file:///jest-mock-import-meta.js'),
                  ),
                ]),
              )
            }
          },
        },
      }
    },
  ],
}
