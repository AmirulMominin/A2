import { Router } from "express"
import { issueController } from "./issue.controller";
import auth from "../../middleware/auth";

const router = Router();

router.get("/", issueController.getAllIssue)
router.post("/", auth('contributor', 'maintainer'), issueController.postAIssue)
router.get("/:id", issueController.getSingleIssue)
router.patch('/:id', auth('contributor', 'maintainer'), issueController.updateAnIssue)
router.delete('/:id', auth("maintainer"), issueController.deleteAnIssue)
export const issueRoute = router