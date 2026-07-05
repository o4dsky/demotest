class ConditionEvaluator {

    static evaluate(
        condition,
        context
    ) {

        const value =
            condition.field
                .split('.')
                .reduce(
                    (obj, key) =>
                        obj?.[key],
                    context
                );

        switch (
            condition.operator
        ) {

            case 'eq':
                return value === condition.value;

            case 'gt':
                return value > condition.value;

            case 'lt':
                return value < condition.value;

            default:
                return false;
        }
    }
}

module.exports =
    ConditionEvaluator;