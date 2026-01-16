import Koa from 'koa';
import { koaBody } from 'koa-body';
import cors from '@koa/cors';
import { v4 as uuidv4 } from 'uuid';

const app = new Koa();


app.use(cors());


app.use(koaBody({
  urlencoded: true,
  multipart: true,
  json: true,
}));

let tickets = [
  {
    id: uuidv4(),
    name: 'Поменять краску в принтере, ком. 404',
    description: 'Принтер HP, картридж HP-123. Краска закончилась вчера.',
    status: false,
    created: Date.now(),
  },
  {
    id: uuidv4(),
    name: 'Переустановить Windows, ПК-Hall2',
    description: 'Полная переустановка с сохранением данных пользователя.',
    status: true,
    created: Date.now(),
  },
];

app.use(async (ctx) => {
  const { method } = ctx.request.query;
  
  if (ctx.request.method === 'OPTIONS') {
    ctx.status = 204;
    return;
  }

  console.log(`Запрос: ${method}, HTTP-метод: ${ctx.request.method}`);

  switch (method) {
    case 'allTickets':
      ctx.response.body = tickets.map((ticket) => {
        const { description, ...ticketWithoutDesc } = ticket;
        return ticketWithoutDesc;
      });
      return;

    case 'ticketById':
      const { id: ticketId } = ctx.request.query;
      const ticket = tickets.find((t) => t.id === ticketId);
      if (ticket) {
        ctx.response.body = ticket;
      } else {
        ctx.response.status = 404;
        ctx.response.body = { error: 'Ticket not found' };
      }
      return;

    case 'createTicket':
      if (ctx.request.method !== 'POST') {
        ctx.response.status = 405;
        return;
      }
      const { name, description, status } = ctx.request.body;
      const newTicket = {
        id: uuidv4(),
        name,
        description: description || '',
        status: status === true || status === 'true',
        created: Date.now(),
      };
      tickets.push(newTicket);
      ctx.response.body = newTicket;
      return;

    case 'updateById':
      if (ctx.request.method !== 'POST') {
        ctx.status = 405;
        return;
      }
      const { id: updateId } = ctx.request.query;
      const index = tickets.findIndex((t) => t.id === updateId);
      if (index !== -1) {
        const body = ctx.request.body;
        tickets[index] = {
            ...tickets[index],
            ...body,
            status: body.status !== undefined ? (String(body.status) === 'true') : tickets[index].status
        };
        ctx.response.body = tickets[index];
      } else {
        ctx.response.status = 404;
        ctx.response.body = { error: 'Ticket not found' };
      }
      return;

    case 'deleteById':
      const { id: deleteId } = ctx.request.query;
      const initialLength = tickets.length;
      tickets = tickets.filter((t) => t.id !== deleteId);
      if (tickets.length < initialLength) {
        ctx.response.status = 204;
      } else {
        ctx.response.status = 404;
        ctx.response.body = { error: 'Ticket not found' };
      }
      return;

    default:
      ctx.response.status = 404;
      ctx.response.body = { error: 'Unknown method' };
      return;
  }
});

const port = process.env.PORT || 7070;
app.listen(port, () => {
  console.log(`The server is running on http://localhost:${port}`);
});