function validate(rules, { partial = false } = {}) {
    return (req, res, next) => {
        const { errors, data } = rules(req.body, partial);

        if (errors.length) {
            return res.status(400).json({
                error: { status: 400, message: 'Validation failed', details: errors }
            });
        }

        res.locals.validatedBody = data;
        next();
    };
}

module.exports = validate;
