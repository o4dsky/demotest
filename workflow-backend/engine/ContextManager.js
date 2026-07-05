class ContextManager {

    get(
        context,
        path
    ) {

        return path
            .split('.')
            .reduce(
                (obj, key) =>
                    obj?.[key],
                context
            );
    }

    set(
        context,
        key,
        value
    ) {
        context[key] = value;
    }
}

module.exports =
    ContextManager;