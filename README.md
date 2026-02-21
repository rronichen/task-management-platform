# Task Management Platform

Full-stack task management system with ASP.NET Core + React TypeScript.

**Tech:** .NET 9, EF Core, MySQL, React, TypeScript, Vite

---

## Quick Start

### Backend
```bash
cd TaskManagement.API
```

Update MySQL password in `appsettings.json`:
```json
"DefaultConnection": "Server=localhost;Database=TaskManagementDB;User=root;Password=YOUR_PASSWORD;"
```

Run:
```bash
dotnet ef database update
dotnet run
```

API: `http://localhost:5000` | Swagger: `http://localhost:5000/swagger`

### Frontend
```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:3000`

---

## How It Works

**Two task types:** Procurement (3 steps) and Development (4 steps).

Each task moves through numbered statuses. Moving forward requires specific data (e.g., moving Procurement to step 2 needs two price quotes). You can always go backwards. Tasks close only from the final step.

Demo users (Alice, Bob, Charlie) are auto-created.

---

## Adding New Task Types

**The main goal:** Add a third task type without changing existing code.

Here's how:

**1. Create one new file** — e.g., `TaskTypes/LegalTaskDefinition.cs`:

```csharp
public class LegalTaskDefinition : ITaskTypeDefinition
{
    public string TaskType => "Legal";
    public int MaxStatus => 2;

    public ValidationResult ValidateTransition(int toStatus, Dictionary<string, string> data)
    {
        if (toStatus == 2 && string.IsNullOrWhiteSpace(data.GetValueOrDefault("contractNumber")))
            return ValidationResult.Fail("Contract number required.");
        return ValidationResult.Ok();
    }

    public async Task SaveCustomData(int taskId, int toStatus, 
                                      Dictionary<string, string> data, AppDbContext db)
    {
        var task = await db.Tasks.FindAsync(taskId);
        var existing = JsonSerializer.Deserialize<Dictionary<string, string>>(task.CustomData) 
                       ?? new();
        foreach (var kv in data) existing[kv.Key] = kv.Value;
        task.CustomData = JsonSerializer.Serialize(existing);
        await db.SaveChangesAsync();
    }
}
```

**2. Register it** in `Program.cs`:
```csharp
builder.Services.AddScoped<ITaskTypeDefinition, LegalTaskDefinition>();
```

**Done.** No changes to `TaskService`, `TasksController`, database, or workflow logic.

### Why This Works

- `TaskService` doesn't know about Procurement or Development — it only talks to `ITaskTypeDefinition`
- `TaskTypeRegistry` automatically finds all registered definitions via dependency injection
- Custom fields are stored as JSON, so no migration needed
- Each task type validates and saves its own fields

This is the **Open/Closed Principle**: open for extension, closed for modification.

---

## Design Choice: JSON vs Separate Tables

The assignment asks how to store custom fields. I chose **JSON column**.

**My approach:**
```
Tasks table
─────────────────────────────────────────
Id | TaskType    | CustomData
1  | Procurement | {"priceQuote1":"...", "priceQuote2":"..."}
2  | Legal       | {"contractNumber":"123"}
```

**Why JSON:**
- Zero schema changes when adding task types
- Perfect fit for the extensibility goal
- Simple and flexible

**Alternative — separate tables:**
Create `ProcurementData` and `DevelopmentData` tables with typed columns. Better for complex queries but requires migration for each new type.

**Trade-off:** JSON gives maximum extensibility at the cost of database-level validation. I handle validation in code (`ValidateTransition`) instead.

---

## Project Structure

```
Backend:
├── Controllers/        API endpoints
├── Data/              EF Core context
├── Models/            TaskItem, User
├── Services/          ITaskTypeDefinition, TaskService, Registry
└── TaskTypes/         Procurement + Development definitions

Frontend:
└── src/
    ├── api/           Axios calls
    ├── types.ts       Interfaces + field definitions
    ├── App.tsx        Main component
    └── components/    CreateTaskForm, TaskCard, StatusChangeForm
```