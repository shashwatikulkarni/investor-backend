"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchController = void 0;
const matchService_1 = require("../services/matchService");
class MatchController {
    static async getRecommendedDeals(req, res) {
        const result = await matchService_1.MatchService.getRecommendedDeals(req.user.id);
        res.status(200).json({ status: 'success', data: result });
    }
}
exports.MatchController = MatchController;
//# sourceMappingURL=matchController.js.map