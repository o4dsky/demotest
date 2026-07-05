def function1(*parameters):
    print("this is function1")
    return 1

def function2(*parameters):
    print("this is function2")
    print("value in function2", parameters)
    return 2


def function3(*parameters):
    print("this is function3")
    print("value in function3", parameters)
    return 3

input = [
    {
        "function": function1,
        "params": ["A", "B", "C"]
    },
    {
        "function": function2,
        "params": ["X", "Y", "Z", "P"]
    },
    {
        "function": function3,
        "params": ["M", "N"]
    }
]

fnOutput = None

for index, eachStep in enumerate(input):
    
    fn = eachStep["function"]
    parameters = eachStep["params"]

    if index == 0:
        fnOutput = fn(*parameters)
    else:
        fnOutput = fn(fnOutput, *parameters)
