
import re


def clean_resume(text: str) -> str:

    # 1. Normalize line endings
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # 2. Remove unwanted control characters
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)

    # 3. Normalize spaces and tabs
    text = re.sub(r"[ \t]+", " ", text)

    # 4. Remove excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)

    # 5. Remove spaces before punctuation
    text = re.sub(r"\s+([.,;:!?])", r"\1", text)

    # 6. Remove leading and trailing spaces from each line
    text = "\n".join(line.strip() for line in text.split("\n"))

    # 7. Remove leading and trailing whitespace
    text = text.strip()

    return text
