# Recommendation API

The FastAPI implementation runs locally without a database or Azure services.
Users and items are stored in memory and reset when the app restarts. Items can
be anything recommendable, such as jobs, properties, courses, or products.

All routes below use `/api/v1` as the common prefix.

| Method and route | Purpose |
|---|---|
| `POST /users` | Create a user with attributes and preferences. |
| `GET /users/{user_id}` | Retrieve a user. |
| `PATCH /users/{user_id}` | Update attributes or preferences. |
| `DELETE /users/{user_id}` | Delete a user. |
| `POST /items` | Create an item with its type, content, and attributes. |
| `GET /items` | Browse/search items with filters and pagination. |
| `GET /items/{item_id}` | Retrieve an item. |
| `PATCH /items/{item_id}` | Update an item. |
| `DELETE /items/{item_id}` | Delete an item. |
| `POST /recommendations` | Recommend items for a user or supplied context. |
| `POST /rankings` | Rank a supplied set of items for a user or context. |
| `GET /items/{item_id}/similar` | Retrieve similar items. |
