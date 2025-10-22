import { db } from "@/lib/db";

export async function GET() {
    const data = await db.query("SELECT * FROM score")
    return Response.json(data.rows)
}

export async function POST(req: Request) {
    const body = await req.json()
    try {
        const data = await db.query("UPDATE score set balance = $1 where id = 1", [body.balance])
        console.log(data)
    } catch (err) {
        return Response.json((err as Error).message)
    }
    return Response.json({ message: "saved" })
}