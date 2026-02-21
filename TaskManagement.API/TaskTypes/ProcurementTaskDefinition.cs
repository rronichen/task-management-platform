using System.Text.Json;
using TaskManagement.API.Data;
using TaskManagement.API.Services;

namespace TaskManagement.API.TaskTypes;

public class ProcurementTaskDefinition : ITaskTypeDefinition
{
    public string TaskType => "Procurement";
    public int MaxStatus => 3;

    public ValidationResult ValidateTransition(int toStatus, Dictionary<string, string> data)
    {
        if (toStatus == 2)
        {
            if (!data.ContainsKey("priceQuote1") || string.IsNullOrWhiteSpace(data["priceQuote1"]))
                return ValidationResult.Fail("Price Quote 1 is required.");
            if (!data.ContainsKey("priceQuote2") || string.IsNullOrWhiteSpace(data["priceQuote2"]))
                return ValidationResult.Fail("Price Quote 2 is required.");
        }

        if (toStatus == 3)
        {
            if (!data.ContainsKey("receipt") || string.IsNullOrWhiteSpace(data["receipt"]))
                return ValidationResult.Fail("Receipt is required.");
        }

        return ValidationResult.Ok();
    }

    public async Task SaveCustomData(int taskId, int toStatus, Dictionary<string, string> data, AppDbContext db)
    {
        var task = await db.Tasks.FindAsync(taskId);
        if (task == null) return;

        var existing = JsonSerializer.Deserialize<Dictionary<string, string>>(task.CustomData) 
                       ?? new Dictionary<string, string>();

        foreach (var kv in data)
            existing[kv.Key] = kv.Value;

        task.CustomData = JsonSerializer.Serialize(existing);
        await db.SaveChangesAsync();
    }
}