use std::env;
use std::fmt;
use std::process::ExitCode;

use wasm_bindgen_cli_support::Bindgen;

enum Failure {
    PathsMissing,
    NotWritten(String),
}

impl fmt::Display for Failure {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::PathsMissing => {
                formatter.write_str("give the path of the module and that of the folder to write")
            }
            Self::NotWritten(cause) => write!(formatter, "the bindings were not written: {cause}"),
        }
    }
}

fn write_bindings() -> Result<(), Failure> {
    let mut paths = env::args().skip(1);
    let (Some(module), Some(folder)) = (paths.next(), paths.next()) else {
        return Err(Failure::PathsMissing);
    };
    Bindgen::new()
        .input_path(module)
        .out_name("parser")
        .typescript(true)
        .reset_state_function(true)
        .web(true)
        .and_then(|bindings| bindings.generate(folder))
        .map_err(|cause| Failure::NotWritten(format!("{cause:#}")))
}

fn main() -> ExitCode {
    match write_bindings() {
        Ok(()) => ExitCode::SUCCESS,
        Err(failure) => {
            eprintln!("{failure}");
            ExitCode::FAILURE
        }
    }
}
