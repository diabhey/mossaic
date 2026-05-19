import { MossClient } from '@moss-dev/moss'

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)
try {
  await client.deleteIndex('demo-product_catalog')
  console.log('Deleted demo-product_catalog')
} catch (err) {
  console.error('Delete failed:', err.message)
}
const remaining = await client.listIndexes()
console.log('Remaining indexes:', remaining.map((i) => `${i.name} (${i.docCount} docs)`).join(', '))
