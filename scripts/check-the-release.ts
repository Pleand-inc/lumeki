import { reasonsAgainstTheRelease } from "lumeki/scripts/release";

const [tag = ""] = process.argv.slice(2);
const reasons = reasonsAgainstTheRelease(tag, process.cwd());

for (const reason of reasons) console.error(reason);
if (reasons.length > 0) process.exit(1);
