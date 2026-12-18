pub const SMOKE_MESSAGE: &str = "kakicall smoke";

pub fn smoke_message() -> &'static str {
    SMOKE_MESSAGE
}

#[cfg(test)]
mod tests {
    use super::smoke_message;

    #[test]
    fn smoke_message_is_stable() {
        assert_eq!(smoke_message(), "kakicall smoke");
    }
}
