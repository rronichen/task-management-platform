using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Data;
using TaskManagement.API.Models;

namespace TaskManagement.API.Services;

public class TaskService
{
    private readonly AppDbContext _db;
    private readonly TaskTypeRegistry _registry;

    public TaskService(AppDbContext db, TaskTypeRegistry registry)
    {
        _db = db;
        _registry = registry;
    }

    public async Task<TaskItem> CreateTaskAsync(string taskType, int assignedUserId)
    {
        // Validate task type exists
        _registry.Get(taskType);

        var task = new TaskItem
        {
            TaskType = taskType,
            AssignedUserId = assignedUserId,
            CurrentStatus = 1,
            IsClosed = false,
            CreatedAt = DateTime.UtcNow
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();
        return await GetTaskAsync(task.Id);
    }

public async Task<TaskItem> ChangeStatusAsync(int taskId, int toStatus, int assignedUserId, Dictionary<string, string> data)
{
    var task = await GetTaskAsync(taskId);

    if (task.IsClosed)
        throw new InvalidOperationException("Task is closed and cannot be modified.");

    var definition = _registry.Get(task.TaskType);

    if (toStatus > task.CurrentStatus && toStatus != task.CurrentStatus + 1)
        throw new InvalidOperationException("Forward moves must be sequential.");

    if (toStatus < 1 || toStatus > definition.MaxStatus)
        throw new InvalidOperationException($"Invalid status. Must be between 1 and {definition.MaxStatus}.");

    var isForwardMove = toStatus > task.CurrentStatus;

    if (isForwardMove)
    {
        var validation = definition.ValidateTransition(toStatus, data);
        if (!validation.IsValid)
            throw new InvalidOperationException(validation.Error);
    }

    task.CurrentStatus = toStatus;
    task.AssignedUserId = assignedUserId;
    await _db.SaveChangesAsync();

    if (isForwardMove)
        await definition.SaveCustomData(taskId, toStatus, data, _db);

    return await GetTaskAsync(taskId);
}
    public async Task<TaskItem> CloseTaskAsync(int taskId)
    {
        var task = await GetTaskAsync(taskId);

        // Rule 2
        if (task.IsClosed)
            throw new InvalidOperationException("Task is already closed.");

        var definition = _registry.Get(task.TaskType);

        // Rule 6: Only from final status
        if (task.CurrentStatus != definition.MaxStatus)
            throw new InvalidOperationException($"Task can only be closed from status {definition.MaxStatus}.");

        task.IsClosed = true;
        await _db.SaveChangesAsync();
        return await GetTaskAsync(taskId);
    }

    public async Task<List<TaskItem>> GetUserTasksAsync(int userId)
    {
        return await _db.Tasks
            .Include(t => t.AssignedUser)
            .Where(t => t.AssignedUserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task<TaskItem> GetTaskAsync(int taskId)
    {
        return await _db.Tasks
            .Include(t => t.AssignedUser)
            .FirstOrDefaultAsync(t => t.Id == taskId)
            ?? throw new KeyNotFoundException($"Task {taskId} not found.");
    }
}