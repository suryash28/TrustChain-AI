import os
from dotenv import load_dotenv
import json
from groq import Groq

load_dotenv()
class GroqLLM:

    def __init__(self):

        self.api_key = os.getenv("GROQ_API_KEY")
        self.model = os.getenv(
            "GROQ_MODEL",
            "llama-3.3-70b-versatile"
        )

        if not self.api_key:
            raise ValueError(
                "GROQ_API_KEY missing. Configure it in the project .env file."
            )

        self.client = Groq(api_key=self.api_key)

    def generate_response(
        self,
        system_prompt: str,
        user_prompt: str,
        json_mode: bool = False
    ):

        options = {}

        if json_mode:
            options["response_format"] = {"type": "json_object"}

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],
            temperature=0.1,
            max_tokens=1500,
            **options
        )

        content = response.choices[0].message.content

        if json_mode:
            return json.loads(content)

        return content


if __name__ == "__main__":

    llm = GroqLLM()

    response = llm.generate_response(
        system_prompt=(
            "You are a helpful AI assistant for an e-commerce "
            "refund decision system."
        ),
        user_prompt=(
            "Explain in one sentence why refund policies "
            "are important."
        )
    )

    print("\n========== GROQ CONNECTION TEST ==========")
    print(response)