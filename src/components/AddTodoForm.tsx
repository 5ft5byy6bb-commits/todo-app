import { useState, type FormEvent } from 'react'
import type { DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { Plus } from './Icons'
import { useT } from '../i18n'

export default function AddTodoForm({ date, placeholder }: { date: DateKey; placeholder: string }) {
  const { addTodo } = useTodos()
  const t = useT()
  const [title, setTitle] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    addTodo(trimmed, date)
    setTitle('')
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <span className="add-icon"><Plus size={18} /></span>
      <input
        className="add-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={placeholder}
        aria-label={t.addForm.newTask}
        autoFocus
      />
      <button className="btn btn-primary" type="submit" disabled={!title.trim()}>
        {t.addForm.add}
      </button>
    </form>
  )
}
