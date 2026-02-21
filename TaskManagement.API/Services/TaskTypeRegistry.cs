namespace TaskManagement.API.Services;

public class TaskTypeRegistry
{
    private readonly Dictionary<string, ITaskTypeDefinition> _definitions;

    public TaskTypeRegistry(IEnumerable<ITaskTypeDefinition> definitions)
    {
        _definitions = definitions.ToDictionary(d => d.TaskType, d => d);
    }

    public ITaskTypeDefinition Get(string taskType)
    {
        if (!_definitions.TryGetValue(taskType, out var definition))
            throw new ArgumentException($"Unknown task type: {taskType}");
        return definition;
    }
}