const aiService = require('../services/ai.service');

const chat = async (req, res, next) => {
  try {
    const { message } = req.body;
    console.log('[FlowAI] User query received:', message);
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const result = await aiService.processUserMessage(req.user._id, message.trim());
    console.log('[FlowAI] Generated reply length:', result.reply?.length);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error('[FlowAI Error]:', err);
    next(err);
  }
};

const getSuggestions = async (req, res, next) => {
  try {
    const suggestions = [
      'How much did I spend in last month?',
      'How much did I spend on 30 Nov 2026?',
      'What is my Net Available Liquidity?',
      'Show my active budget limits',
      'Add expense of ₹350 for Chai & Snacks',
      'What are my highest expense categories?',
    ];
    return res.status(200).json({
      success: true,
      data: suggestions,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  chat,
  getSuggestions,
};
