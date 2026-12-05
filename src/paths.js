// Pure path and key derivation, kept separate from the Actions plumbing so it can
// be tested without a runner.

/**
 * Claude Code derives a project's transcript/memory directory name from the
 * working directory, replacing anything that is not alphanumeric, `_` or `.`
 * with `-`. On a runner `/home/runner/work/my-repo/my-repo` becomes
 * `-home-runner-work-my-repo-my-repo`.
 */
function slugForWorkspace(workspace) {
  return workspace.replace(/[^A-Za-z0-9_.]/g, "-");
}

/**
 * Where Claude Code keeps this workspace's auto-memory. Derived rather than
 * configured: the cached path is then by construction the path Claude Code reads,
 * with nothing for a caller to set and so nothing for a caller to get wrong.
 */
function memoryPath(home, workspace) {
  return `${home}/.claude/projects/${slugForWorkspace(workspace)}/memory`;
}

/**
 * Where a repository's store lives in the bucket. Keyed by repository and nothing narrower: what an agent learns is knowledge about the repository, not about one branch, and a scheduled job needs to read whatever the last run wrote.
 */
function objectPrefix(repository) {
  return `${repository}/memory/`;
}

/**
 * Splits the `bucket` input into the bucket name and the key prefix every repository's store sits under. The input is a bare bucket name, or a bucket name and a path within it (`my-bucket/ci/agent-memory`), so the store can share a bucket with other data.
 */
function location(input, repository) {
  const [bucket, ...rest] = input.split("/");
  const base = rest.filter((part) => part !== "").join("/");
  if (bucket === "") {
    throw new Error(`the bucket input names no bucket: ${input}`);
  }
  return { bucket, prefix: `${base === "" ? "" : `${base}/`}${objectPrefix(repository)}` };
}

function relativePath(prefix, key) {
  return key.slice(prefix.length);
}

export { location, memoryPath, objectPrefix, relativePath, slugForWorkspace };
