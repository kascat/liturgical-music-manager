#!/usr/bin/env tsx
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import readline from 'readline'

const prisma = new PrismaClient()

function prompt(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    rl.question(question, (answer) => { rl.close(); resolve(answer) })
  })
}

async function main() {
  console.log('\n🎵 Liturgical Music Manager — Criar Usuário\n')

  const name = await prompt('Nome: ')
  const email = await prompt('Email: ')
  const password = await prompt('Senha: ')

  if (!name.trim() || !email.trim() || !password.trim()) {
    console.error('\n❌ Todos os campos são obrigatórios.')
    process.exit(1)
  }

  if (password.length < 8) {
    console.error('\n❌ A senha deve ter pelo menos 8 caracteres.')
    process.exit(1)
  }

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) {
    console.error(`\n❌ Já existe um usuário com o email ${email}.`)
    process.exit(1)
  }

  const hashedPassword = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name: name.trim(), email: email.trim(), password: hashedPassword },
  })

  console.log(`\n✅ Usuário criado com sucesso!`)
  console.log(`   Nome:  ${user.name}`)
  console.log(`   Email: ${user.email}`)
  console.log(`\n   Acesse: http://localhost:3000/admin/login\n`)
}

main()
  .catch((e) => { console.error('\n❌ Erro:', e.message); process.exit(1) })
  .finally(() => prisma.$disconnect())
