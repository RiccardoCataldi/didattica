"""Performs various check on the codebase.

This script should be run in an environment with isntalled only the following.
- Python,
- Poetry,
- the mandatory dependencies,
- and the ``dev`` development dependencies,
without the package itself installed.

"""

import os
import subprocess
import sys
from loguru import logger

LIB_NAME = "didattica-api"


def uninstall_main_package() -> None:
    """Uninstalls the the main package."""
    if subprocess.run(("pip", "uninstall", LIB_NAME, "--yes")).returncode != 0:
        logger.error(f"Could not uninstall the `{LIB_NAME}` package. Aborting.")
        sys.exit(1)


def install_main_package() -> None:
    if (
        subprocess.run(("pip", "install", "--upgrade", "--no-deps", ".")).returncode
        != 0
    ):
        logger.error("Could not install the package.")
        sys.exit(1)


# paths of the files and folders to analyze and lint
CODE = ("pre_commit_script.py", "src/")

# check for syntax errors, ignoring style errors
flags: tuple[str, ...]
if "CI" in os.environ and os.environ["CI"] == "true":
    flags = ("--exit-non-zero-on-fix",)
else:
    flags = ("--fix",)
proc = subprocess.run(("poetry", "run", "ruff", "check") + flags + CODE)
if proc.returncode != 0:
    logger.error("Static code analysis with Ruff has found some errors. Aborting.")
    sys.exit(1)

# Check the formatting of the files during CI and formats them when running locally.
if "CI" in os.environ and os.environ["CI"] == "true":
    flags = ("--check", "--diff")
else:
    flags = ()
if subprocess.run(("poetry", "run", "python", "-m", "black") + flags + CODE).returncode != 0:
    logger.error("Some files need to be reformatted. Aborting.")
    sys.exit(1)

# Check the formatting of the files during CI and formats them when running locally.
if "CI" in os.environ and os.environ["CI"] == "true":
    flags = ("--diff",)
else:
    flags = ()
proc = subprocess.run(("poetry", "run", "ruff", "format") + flags + CODE)
if proc.returncode != 0:
    logger.error("Some files need to be reformatted. Aborting.")
    sys.exit(1)

# typing analysis of the this script and of the source code with MyPy
env = os.environ.copy()
env["MYPYPATH"] = "src"
for path, name in zip(
    [
        "pre_commit_script.py",
        "src/",
    ],
    ["pre commit script", "source code"],
):
    if subprocess.run(("poetry", "run", "python", "-m", "mypy", path), env=env).returncode != 0:
        logger.error(f"MyPy has found some errors in the {name}. Aborting.")
        sys.exit(1)

# Check for unused dependencies in the source code.
if subprocess.run(("poetry", "run", "deptry", "src")).returncode != 0:
    logger.error("deptry has found some unused mandatory dependencies. Aborting.")
    sys.exit(1)

# Install the package.
# Using pip because Poetry installs the current project in editable mode, which we do
# not want because we're testing the packaging itself. The `--upgrade` flag makes sure
# that a fresh install is created no matter if the package was previously installed or
# not. The dependencies are ignored because they must be installed before running this
# script.
install_main_package()

# Typing analysis of the the installed modules.
LIB_NAME_UNDERSCORE = LIB_NAME.replace("-", "_")
if subprocess.run(("poetry", "run", "python", "-m", "mypy", "-p", LIB_NAME_UNDERSCORE)).returncode != 0:
    logger.error(
        f"MyPy has found some errors in the installed {LIB_NAME_UNDERSCORE} module. Aborting."
    )
    uninstall_main_package()
    sys.exit(1)

uninstall_main_package()
install_main_package()
sys.exit(0)
