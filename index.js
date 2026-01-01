const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))
app.use(express.json())

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
})

/* =========================
   In-Memory Data Storage
========================= */
const users = []
const exercises = []

/* =========================
   Create New User
========================= */
app.post('/api/users', (req, res) => {
  const user = {
    username: req.body.username,
    _id: Date.now().toString()
  }

  users.push(user)
  res.json(user)
})

/* =========================
   Get All Users
========================= */
app.get('/api/users', (req, res) => {
  res.json(users)
})

/* =========================
   Add Exercise
========================= */
app.post('/api/users/:_id/exercises', (req, res) => {
  const user = users.find(u => u._id === req.params._id)
  if (!user) return res.send('User not found')

  const date = req.body.date
    ? new Date(req.body.date)
    : new Date()

  const exercise = {
    userId: user._id,
    description: req.body.description,
    duration: Number(req.body.duration),
    date: date.toDateString()
  }

  exercises.push(exercise)

  res.json({
    _id: user._id,
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date
  })
})

/* =========================
   Get Exercise Logs
========================= */
app.get('/api/users/:_id/logs', (req, res) => {
  const user = users.find(u => u._id === req.params._id)
  if (!user) return res.send('User not found')

  let userExercises = exercises.filter(e => e.userId === user._id)

  if (req.query.from) {
    userExercises = userExercises.filter(
      e => new Date(e.date) >= new Date(req.query.from)
    )
  }

  if (req.query.to) {
    userExercises = userExercises.filter(
      e => new Date(e.date) <= new Date(req.query.to)
    )
  }

  if (req.query.limit) {
    userExercises = userExercises.slice(0, Number(req.query.limit))
  }

  res.json({
    username: user.username,
    _id: user._id,
    count: userExercises.length,
    log: userExercises.map(e => ({
      description: e.description,
      duration: e.duration,
      date: e.date
    }))
  })
})

/* =========================
   Start Server
========================= */
const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
