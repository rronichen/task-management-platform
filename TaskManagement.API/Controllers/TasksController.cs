using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Services;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/tasks")]
public class TasksController : ControllerBase
{
    private readonly TaskService _taskService;

    public TasksController(TaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpPost("{id}/status")]
    public async Task<IActionResult> ChangeStatus(int id, [FromBody] ChangeStatusRequest req)
    {
        try
        {
            var task = await _taskService.ChangeStatusAsync(id, req.ToStatus, req.AssignedUserId, req.Data);
            return Ok(task);
        }
        catch (KeyNotFoundException ex) { return NotFound(new { message = ex.Message }); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPost("{id}/close")]
    public async Task<IActionResult> CloseTask(int id)
    {
        try
        {
            var task = await _taskService.CloseTaskAsync(id);
            return Ok(task);
        }
        catch (KeyNotFoundException ex) { return NotFound(new { message = ex.Message }); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPost]
    public async Task<IActionResult> CreateTask([FromBody] CreateTaskRequest req)
    {
        try
        {
            var task = await _taskService.CreateTaskAsync(req.TaskType, req.AssignedUserId);
            return Ok(task);
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserTasks(int userId)
    {
        var tasks = await _taskService.GetUserTasksAsync(userId);
        return Ok(tasks);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetTask(int id)
    {
        try
        {
            var task = await _taskService.GetTaskAsync(id);
            return Ok(task);
        }
        catch (KeyNotFoundException ex) { return NotFound(new { message = ex.Message }); }
    }
}

// DTOs
public record CreateTaskRequest(string TaskType, int AssignedUserId);
public class ChangeStatusRequest
{
    public int ToStatus { get; set; }
    public int AssignedUserId { get; set; }
    public Dictionary<string, string> Data { get; set; } = new();
}