import express from 'express'

const app = express()

app.use(express.json())

app.listen(3000, (error) => {
  if (error) throw error
  console.log('Server listening on http://localhost:3000')
})
