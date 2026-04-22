const express = require('express')
const app = express()
app.use(express.json())

function tokenize(expr) {
  const tokens = []
  let i = 0
  while (i < expr.length) {
    if (expr[i] === ' ') { i++; continue }
    if (/[\d.]/.test(expr[i])) {
      let num = ''
      while (i < expr.length && /[\d.]/.test(expr[i])) num += expr[i++]
      tokens.push({ type: 'num', value: parseFloat(num) })
    } else if (['+', '-', '*', '/'].includes(expr[i])) {
      tokens.push({ type: 'op', value: expr[i++] })
    } else {
      throw new Error(`Unexpected character: ${expr[i]}`)
    }
  }
  return tokens
}

function evaluate(tokens) {
  let pos = 0

  function parseExpr() {
    let left = parseTerm()
    while (pos < tokens.length && (tokens[pos].value === '+' || tokens[pos].value === '-')) {
      const op = tokens[pos++].value
      const right = parseTerm()
      left = op === '+' ? left + right : left - right
    }
    return left
  }

  function parseTerm() {
    let left = parseFactor()
    while (pos < tokens.length && (tokens[pos].value === '*' || tokens[pos].value === '/')) {
      const op = tokens[pos++].value
      const right = parseFactor()
      if (op === '/') {
        if (right === 0) throw new Error('Division by zero')
        left /= right
      } else {
        left *= right
      }
    }
    return left
  }

  function parseFactor() {
    if (pos < tokens.length && tokens[pos].type === 'num') return tokens[pos++].value
    throw new Error('Expected number')
  }

  const result = parseExpr()
  if (pos !== tokens.length) throw new Error('Unexpected token')
  return result
}

function calculate(expression) {
  const normalized = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
  try {
    const tokens = tokenize(normalized)
    if (tokens.length === 0) return 'Error'
    const result = evaluate(tokens)
    if (!isFinite(result)) return 'Error'
    return String(parseFloat(result.toFixed(10)))
  } catch {
    return 'Error'
  }
}

app.post('/calculate', (req, res) => {
  const { expression } = req.body
  if (typeof expression !== 'string') return res.status(400).json({ result: 'Error' })
  res.json({ result: calculate(expression) })
})

const PORT = 3001
app.listen(PORT, () => console.log(`Calculator backend running on http://localhost:${PORT}`))
