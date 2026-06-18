import tiktoken


class TokenService:
    def __init__(self):

        self.encoding = tiktoken.get_encoding("cl100k_base")

    def count_tokens(self, text: str | None) -> int:
        return len(self.encoding.encode(text))

    def calculate_usage(
        self,
        prompt: str | None,
        llm_response: str | None,
        max_context: int = 128000,
    ):

        prompt_tokens = self.count_tokens(prompt)

        llm_response_tokens = self.count_tokens(llm_response)

        total_tokens = prompt_tokens + llm_response_tokens

        context_usage = round((total_tokens / max_context) * 100, 2)

        return {
            "prompt_tokens": prompt_tokens,
            "llm_response_tokens": llm_response_tokens,
            "total_tokens": total_tokens,
            "context_usage_percentage": f"{context_usage}%",
        }
