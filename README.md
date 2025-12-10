## Запуск приложения

```bash
cd balance-manager
docker-compose up --build
```

## Проверка работы

### Через браузер:
Откройте: http://localhost:3000/users/1/balance

Должны увидеть:
```json
{
  "id": 1,
  "balance": 1000
}
```

### Через curl:

**Проверка баланса:**
```bash
curl http://localhost:3000/users/1/balance
```

**Пополнение баланса:**
```bash
curl -X POST http://localhost:3000/users/1/deposit \
  -H "Content-Type: application/json" \
  -d '{"amount": 500, "description": "Пополнение"}'
```

**Покупка предмета:**
```bash
curl -X POST http://localhost:3000/users/1/debit-balance \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "action": "purchase", "product": "Меч"}'
```

**История транзакций:**
```bash
curl http://localhost:3000/users/1/history
```

## Остановка

```bash
docker-compose down
```