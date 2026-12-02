# Salesforce Contact Manager

Sistema de gerenciamento de contatos desenvolvido na plataforma Salesforce, utilizando Apex e Lightning Web Components (LWC).

O projeto foi desenvolvido com o objetivo de praticar desenvolvimento Salesforce, integração entre Apex e LWC, operações CRUD e testes automatizados.

##  Objetivo

Criar uma aplicação que permita gerenciar contatos de forma simples e intuitiva dentro do Salesforce.

##  Tecnologias utilizadas

- Salesforce Platform
- Apex
- Lightning Web Components (LWC)
- JavaScript
- HTML
- CSS
- Jest
- Salesforce CLI
- Visual Studio Code

##  Funcionalidades

- Listagem de contatos.
- Cadastro de novos contatos.
- Edição de contatos existentes.
- Exclusão de contatos com confirmação.
- Pesquisa de contatos por nome.
- Atualização da listagem após operações.
- Notificações de sucesso e erro.

## 🧪 Testes automatizados

O projeto possui testes unitários utilizando Jest para validar o comportamento dos componentes Lightning Web Components.

**Resultado atual: 10 testes aprovados.**

## 📂 Estrutura do projeto

```text
force-app/
└── main/
    └── default/
        ├── classes/
        │   └── ContactController.cls
        └── lwc/
            └── listContact/
                ├── __tests__/
                │   └── listContact.test.js
                ├── listContact.css
                ├── listContact.html
                └── listContact.js
```

## Aprendizados

Durante o desenvolvimento, foram praticados conceitos importantes:

- Desenvolvimento de componentes LWC.
- Integração entre JavaScript e Apex.
- Utilização de métodos Apex para consulta de dados.
- Operações CRUD.
- Eventos e comunicação entre componentes.
- Testes unitários com Jest.
- Versionamento de código com Git e GitHub.

## 👨‍💻 Autor

**Danniel Henrique**

Estudante de Análise e Desenvolvimento de Sistemas, em transição de carreira para desenvolvimento de software, com foco em Salesforce.

[GitHub](https://github.com/dannielhenri)

---

*Projeto desenvolvido para fins de aprendizado e construção de portfólio profissional.*

## 📸 Demonstração

### Tela principal — Gerenciador de Contatos

![Tela principal do Gerenciador de Contatos](docs/images/contact-manager.png)
