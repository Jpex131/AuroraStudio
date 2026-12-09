using Microsoft.AspNetCore.Mvc.RazorPages;

namespace WebDesign.Pages;

public class IndexModel(IConfiguration configuration) : PageModel
{
    public string ContactEmail { get; } =
        configuration["Studio:ContactEmail"] ?? "hello@example.com";
}
