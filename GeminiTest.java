import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class GeminiTest {
    public static void main(String[] args) throws Exception {
        String key = "AIzaSyBdK0ZOatFz1PHQGmFy9n7uK8WnV4bzK-4";
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="
                + key;

        String json = "{\"contents\":[{\"parts\":[{\"text\":\"You are a technical interviewer... return a JSON array of 5 questions\"}]}]}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(new URI(url))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

        HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());

        System.out.println("Status: " + response.statusCode());
        System.out.println("Body: " + response.body());
    }
}
