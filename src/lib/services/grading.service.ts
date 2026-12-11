import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type GradingResult = {
  status: "PASSED" | "FAILED" | "ERROR";
  score: number;
  stdout: string;
  stderr: string;
};

function execFileAsync(
  file: string,
  args: readonly string[],
  options: {
    cwd: string;
    timeout: number;
    maxBuffer: number;
    env: NodeJS.ProcessEnv;
  },
) {
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    execFile(file, [...args], { ...options, encoding: "utf8" }, (error, stdout, stderr) => {
      if (error) {
        Object.assign(error, { stdout, stderr });
        reject(error);
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
}

function parseScore(stdout: string) {
  const passed = Number(stdout.match(/(\d+) passed/)?.[1] ?? 0);
  const failed = Number(stdout.match(/(\d+) failed/)?.[1] ?? 0);
  const errors = Number(stdout.match(/(\d+) error/)?.[1] ?? 0);
  const total = passed + failed + errors;
  return total === 0 ? 0 : Math.round((passed / total) * 100);
}

export async function runPytest(
  code: string,
  hiddenTestCode: string,
): Promise<GradingResult> {
  const directory = await mkdtemp(join(tmpdir(), "hude-grading-"));

  try {
    await writeFile(join(directory, "solution.py"), code, "utf8");
    await writeFile(
      join(directory, "test_solution.py"),
      hiddenTestCode,
      "utf8",
    );

    const python = process.env.PYTHON_BIN ?? "python3";
    const result = await execFileAsync(
      python,
      ["-I", "-m", "pytest", "-q", "--tb=short"],
      {
        cwd: directory,
        timeout: 15_000,
        maxBuffer: 2 * 1024 * 1024,
        env: {
          PATH: process.env.PATH ?? "",
          NODE_ENV: process.env.NODE_ENV ?? "",
          PYTHONDONTWRITEBYTECODE: "1",
          PYTHONNOUSERSITE: "1",
        },
      },
    );

    return {
      status: "PASSED",
      score: 100,
      stdout: result.stdout,
      stderr: result.stderr,
    };
  } catch (error) {
    const result = error as {
      code?: number | string;
      stdout?: string;
      stderr?: string;
      message?: string;
    };
    const stdout = result.stdout ?? "";
    const stderr = result.stderr ?? result.message ?? "";
    const exitedWithFailures =
      typeof result.code === "number" &&
      result.code > 0 &&
      stdout.trim().length > 0;

    return {
      status: exitedWithFailures ? "FAILED" : "ERROR",
      score: parseScore(stdout),
      stdout,
      stderr,
    };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
