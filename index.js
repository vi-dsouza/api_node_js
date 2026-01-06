//carrega as variaveis do ambiente .env para a minha memoria
//toda a comunicacao com js colocar nesse arquivo
require("dotenv").config();

//documentacao
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API de clientes simples usando JS e Node.js',
            version: '1.0.0',
        },
    },
    apis: ['./*.js'], //onde estao os comentarios
};

const swaggerSpec = swaggerJsdoc(options);

const db = require("./db");
const port = process.env.PORT;
const express = require("express");
const app = express();
//configuracao para receber dados json
app.use(express.json());

/**
 * @openapi
 * /:
 *   get:
 *     summary: Home
 *     responses:
 *       200:
 *         description: OK
 */
//rotas
app.get("/", (request, response) => {
    response.json({
        message: "Funcionando!"
    })
})

/**
 * @openapi
 * /clientes/{id}:
 *   get:
 *     summary: Busca somente um cliente ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *            type: integer
 *     responses:
 *       200:
 *         description: Ok
 */
//busca so um cliente
app.get("/clientes/:id", async (request, response) => {
    const cliente = await db.selectCustomer(request.params.id);
    response.json(cliente);
})

/**
 * @openapi
 * /clientes:
 *   get:
 *     summary: Lista todos os clientes
 *     responses:
 *       200:
 *         description: Ok
 */
//sempre que mexer com banco de dados usar async
app.get("/clientes", async (request, response) => {
    const clientes = await db.selectCustomers();
    //reotorna um json de clientes
    response.json(clientes);
})

/**
 * @openapi
 * /clientes/cadastro:
 *   post:
 *     summary: Cria cliente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - idade
 *               - uf
 *             properties:
 *               nome:
 *                 type: string
 *               idade:
 *                 type: integer
 *               uf:
 *                 type: string
 *     responses:
 *       201:
 *         description: Criado
 */
//cadastrar
app.post("/clientes/cadastro", async (request, response) => {
    await db.insertCustomer(request.body);
    response.sendStatus(201);
})

/**
 * @openapi
 * /clientes/update/{id}:
 *   patch:
 *     summary: Atualiza cliente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               idade:
 *                 type: integer
 *               uf:
 *                 type: string
 *     responses:
 *       200:
 *         description: Atualizado
 */
//update
app.patch("/clientes/update/:id", async (request, response) => {
    await db.updateCustomer(request.params.id, request.body);
    response.sendStatus(200);
})

/**
 * @openapi
 * /clientes/delete/{id}:
 *   delete:
 *     summary: Remove um cliente
 *     description: Exclui um cliente pelo ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID do cliente a ser removido
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Cliente removido com sucesso      
 */
//deletar
app.delete("/clientes/delete/:id", async (request, response) => {
    await db.deleteCustomer(request.params.id)
    response.sendStatus(204);
})

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.listen(port);

console.log(`Backend rodando`);