# Teste Técnico Send Flow - Lucas Pontes Soares

Vaga: Desenvolvedor Full Stack

## 🪪 Sobre Mim

Sou **Lucas Pontes Soares**, **Desenvolvedor Full-Stack Júnior** com quase **2 anos de experiência** em **Node.JS**, **React.JS** e gerenciamento de bancos de dados **SQL**.

Habilidade em automação de processos e desenvolvimento de agentes de **IA**.

Com o objetivo em especializar em **Back-end**, busco posição profissional focado em entregar soluções robustas, otimizar processos e contribuir ativamente para o sucesso da equipe.

### 📞 Contato

- 📞 Celular: (14) 98219-7061
- ✉️ Email: <lucasps.dev@outlook.com>
- 👨‍💼 Linkedin: https://www.linkedin.com/in/lucas-pontes-soares/
- 📚 Portfolio: https://lucas-pontes-soares.github.io/portfolio/

## 🚀 O Projeto: Sendflow

O **Sendflow** é uma plataforma simplificada para gestão de envios de mensagens. O sistema permite organizar conexões (canais de envio), gerenciar contatos e agendar mensagens para múltiplos destinatários de forma eficiente.

## 🌐 Deploy

O projeto está disponível para testes no link abaixo:

**URL:** [https://sendflow-lucas-pontes-soares.web.app](https://sendflow-lucas-pontes-soares.web.app)

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React.js com TypeScript
- **Estilização:** Material UI (MUI) e Tailwind CSS
- **Backend/Database:** Firebase (Firestore)
- **Cloud Functions:** Node.js com TypeScript
- **Autenticação:** Firebase Auth
- **Build Tool:** Vite
- **Hospedagem:** Firebase Hosting

## 📋 Funcionalidades do Sistema

- **Autenticação Completa:** Cadastro de usuários e login seguro.
- **Gestão de Conexões:** Criação e edição de "conexões" para organizar para onde as mensagens serão enviadas.
- **Gestão de Contatos:** Cadastro de contatos vinculados a conexões específicas, com validação de campos obrigatórios.
- **Envio e Agendamento de Mensagens:**
  - Envio imediato para múltiplos contatos.
  - Agendamento de data e hora para disparos futuros.
  - Visualização de mensagens por status (Enviadas vs. Agendadas).
- **Validação de Formulários:** Sistema robusto de verificação de campos para evitar erros de preenchimento.

## 🏗️ Estrutura do Projeto

A estrutura foi organizada seguindo boas práticas de separação de responsabilidades:

```text
├── web/
│   ├── src/
│   │   ├── assets/       # Imagens e recursos estáticos
│   │   ├── config/       # Configuração do Firebase (variáveis de ambiente)
│   │   ├── contexts/     # Contexto de Autenticação
│   │   ├── hooks/        # Hooks customizados para abstração do Firestore
│   │   ├── pages/        # Telas principais da aplicação
│   │   ├── services/     # Camada de integração com Firebase (API)
│   │   └── types/        # Definições de tipos TypeScript
├── functions/            # Cloud Functions (Logic de agendamento)
└── firebase.json         # Configurações de Deploy do Firebase
```

## ☁️ Cloud Functions & Agendamento

Originalmente, o sistema foi projetado para utilizar **Firebase Cloud Functions** com um gatilho `onSchedule` para processar mensagens agendadas automaticamente no servidor.

No entanto, como as Cloud Functions exigem o plano **Blaze (Pago)** do Firebase, adotei uma estratégia de **Simulação Local**:
- O código da função está presente em `functions/src/index.ts` (comentado).
- Implementei um **Scheduler Local** no frontend (`App.tsx`).
- **Como funciona:** Enquanto um usuário estiver com a aplicação aberta, um intervalor de 30 segundos verifica no Firestore se existem mensagens cuja data de agendamento já passou e as marca como "enviadas". Isso garante que o teste seja funcional sem custos de infraestrutura.