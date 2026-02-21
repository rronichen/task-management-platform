namespace TaskManagement.API.Services;

public interface ITaskTypeDefinition
{
    string TaskType { get; }
    int MaxStatus { get; }
    ValidationResult ValidateTransition(int toStatus, Dictionary<string, string> data);
    Task SaveCustomData(int taskId, int toStatus, Dictionary<string, string> data, Data.AppDbContext db);
}

public class ValidationResult
{
    public bool IsValid { get; }
    public string? Error { get; }

    private ValidationResult(bool isValid, string? error)
    {
        IsValid = isValid;
        Error = error;
    }

    public static ValidationResult Ok() => new(true, null);
    public static ValidationResult Fail(string error) => new(false, error);
}