
import "dotenv/config";

console.log("R2_BUCKET_NAME:", process.env.R2_BUCKET_NAME);
console.log("R2_ACCOUNT_ID:", process.env.R2_ACCOUNT_ID);
console.log("R2_ACCESS_KEY_ID:", process.env.R2_ACCESS_KEY_ID ? "Set" : "Not Set");
