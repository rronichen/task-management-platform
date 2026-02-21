using System.Text.Json;
using TaskManagement.API.Data;
using TaskManagement.API.Services;

namespace TaskManagement.API.TaskTypes;

public class DevelopmentTaskDefinition : ITaskTypeDefinition
{
    public string TaskType => "Development";
    public int MaxStatus => 4;

    public ValidationResult ValidateTransition(int toStatus, Dictionary<string, string> data)
    {
        if (toStatus == 2)
        {
            if (!data.ContainsKey("specificationText") || string.IsNullOrWhiteSpace(data["specificationText"]))
                return ValidationResult.Fail("Specification text is required.");
        }

        if (toStatus == 3)
        {
            if (!data.ContainsKey("branchName") || string.IsNullOrWhiteSpace(data["branchName"]))
                return ValidationResult.Fail("Branch name is required.");
        }

        if (toStatus == 4)
        {
            if (!data.ContainsKey("versionNumber") || string.IsNullOrWhiteSpace(data["versionNumber"]))
                return ValidationResult.Fail("Version number is required.");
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