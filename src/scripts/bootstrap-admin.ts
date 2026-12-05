import { getPayload } from 'payload'
import config from '../payload.config'

const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim()
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD

if (!email || !password || password.length < 16) {
  throw new Error('Provide BOOTSTRAP_ADMIN_EMAIL and a password of at least 16 characters.')
}

const cms = await getPayload({ config })

try {
  const { totalDocs } = await cms.count({
    collection: 'users',
    where: { role: { equals: 'admin' } },
  })

  if (totalDocs > 0) {
    throw new Error('An administrator already exists. Manage additional accounts in Payload.')
  }

  await cms.create({
    collection: 'users',
    context: { bootstrapAdmin: true },
    data: { email, password, role: 'admin' },
  })

  console.log('Initial administrator created.')
} finally {
  await cms.db.destroy?.()
}
