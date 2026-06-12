const key = "AIzaSyBdK0ZOatFz1PHQGmFy9n7uK8WnV4bzK-4";
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;

fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: 'Say hi' }] }] })
})
    .then(res => res.json())
    .then(console.log)
    .catch(console.error);
