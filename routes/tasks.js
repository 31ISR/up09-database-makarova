router.get('/', (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY id').all()
  res.json(tasks)
})

router.post('/', (req, res) => {
  const title = String(req.body?.title ?? '').trim()
  const projectid = Number((req.body?.projectid ?? '').trim())

  if (!title) return res.status(400).json({ error: 'title обязателен' })

  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectid)
  if (!project) return res.status(400).json({ error: 'Привяжите к существующему проекту'})

  const result = db.prepare('INSERT INTO tasks (title,project_id) VALUES (?,?)').run(title,projectid)
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid)
  res.status(201).json(task)
})

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'id должен быть положительным' })
  }

  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id)
  if (result.changes === 0) return res.status(404).json({ error: 'Проект не найден' })
  res.status(204).end()
})


module.exports = router
