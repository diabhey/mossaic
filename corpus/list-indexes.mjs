import { MossClient } from '@moss-dev/moss'

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)
const indexes = await client.listIndexes()
console.log(JSON.stringify(indexes, null, 2))
