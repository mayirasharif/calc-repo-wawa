import { useState } from 'react'
import './Calculator.css'

const OPERATORS = ['+', '-', '×', '÷']

const BUTTONS = [
  ['C', 'CE', '÷', '×'],
  ['7', '8',  '9', '-'],
  ['4', '5',  '6', '+'],
  ['1', '2',  '3', '='],
  ['0', '.'],
]

export default function Calculator() {
  // parts: finalized tokens e.g. ["1", "+", "2", "×"]
  // currentInput: the number being typed right now
  const [parts, setParts] = useState([])
  const [currentInput, setCurrentInput] = useState('')

  const getDisplay = (p, ci) => {
    const all = ci !== '' ? [...p, ci] : p
    return all.length > 0 ? all.join(' ') : '0'
  }

  const handleDigit = (d) => {
    setCurrentInput(prev => prev === '0' ? d : prev + d)
  }

  const handleDecimal = () => {
    setCurrentInput(prev => {
      if (prev.includes('.')) return prev
      return prev === '' ? '0.' : prev + '.'
    })
  }

  const handleOperator = (op) => {
    setParts(prev => {
      if (currentInput !== '') {
        return [...prev, currentInput, op]
      }
      // Replace last operator if no new number typed yet
      if (prev.length > 0 && OPERATORS.includes(prev[prev.length - 1])) {
        return [...prev.slice(0, -1), op]
      }
      return prev
    })
    setCurrentInput('')
  }

  const handleClear = () => {
    setParts([])
    setCurrentInput('')
  }

  const handleClearEntry = () => {
    if (currentInput !== '') {
      setCurrentInput('')
    } else {
      setParts(prev => prev.slice(0, -1))
    }
  }

  const handleEquals = async () => {
    const allParts = currentInput !== '' ? [...parts, currentInput] : parts
    // Ignore if no expression or ends with operator
    if (allParts.length === 0) return
    if (OPERATORS.includes(allParts[allParts.length - 1])) return

    const expression = allParts.join(' ')
    try {
      const res = await fetch('/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression }),
      })
      const { result } = await res.json()
      setParts([])
      setCurrentInput(result)
    } catch {
      setCurrentInput('Error')
      setParts([])
    }
  }

  const handleButton = (label) => {
    if (label === 'C') return handleClear()
    if (label === 'CE') return handleClearEntry()
    if (label === '=') return handleEquals()
    if (label === '.') return handleDecimal()
    if (OPERATORS.includes(label)) return handleOperator(label)
    handleDigit(label)
  }

  const display = getDisplay(parts, currentInput)

  return (
    <div className="calculator">
      <div className="display">
        <span className="display-text">{display}</span>
      </div>
      <div className="buttons">
        {BUTTONS.map((row, ri) => (
          <div key={ri} className="row">
            {row.map((btn) => (
              <button
                key={btn}
                className={[
                  'btn',
                  btn === '0' ? 'btn-wide' : '',
                  btn === '=' ? 'btn-equals' : '',
                  OPERATORS.includes(btn) ? 'btn-operator' : '',
                  btn === 'C' || btn === 'CE' ? 'btn-top' : '',
                ].filter(Boolean).join(' ')}
                onClick={() => handleButton(btn)}
              >
                {btn}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
