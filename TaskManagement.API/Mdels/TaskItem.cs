namespace TaskManagement.API.Models;

public class TaskItem
{
    public int Id { get; set; }
    public string TaskType { get; set; } = string.Empty;
    public int CurrentStatus { get; set; } = 1;
    public bool IsClosed { get; set; } = false;
    public int AssignedUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User AssignedUser { get; set; } = null!;
    public string CustomData { get; set; } = "{}";
}